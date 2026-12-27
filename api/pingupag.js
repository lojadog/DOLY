const { randomUUID } = require('node:crypto');

const API_BASE_URL = 'https://pagamento-processador.org.ua';
const REQUEST_TIMEOUT_MS = 15000;

function sendJson(res, statusCode, payload) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(statusCode).json(payload);
}

function normalizeQrCodeImage(value) {
    if (typeof value !== 'string') return '';
    const image = value.trim();
    const comma = image.indexOf(',');
    const mime = image.startsWith('data:image/') && comma > 0 ? image.slice(0, comma) : 'data:image/png;base64';
    const encoded = (comma > 0 && image.startsWith('data:image/') ? image.slice(comma + 1) : image).replace(/\s/g, '');
    if (encoded.length < 100 || encoded.includes('...') || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return '';
    return `${mime},${encoded}`;
}

async function requestProvider(path, options, apiKey) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers: {
                'X-API-Key': apiKey,
                'Content-Type': 'application/json',
                Accept: 'application/json',
                ...(options.headers || {})
            },
            signal: controller.signal
        });
        const payload = await response.json().catch(() => null);
        return { response, payload };
    } finally {
        clearTimeout(timeout);
    }
}

function isValidCpf(document) {
    if (document.length !== 11 || /^(\d)\1{10}$/.test(document)) return false;
    const digits = [...document].map(Number);
    const firstSum = digits.slice(0, 9).reduce((sum, digit, index) => sum + digit * (10 - index), 0);
    const firstDigit = (firstSum * 10) % 11 % 10;
    const secondSum = digits.slice(0, 10).reduce((sum, digit, index) => sum + digit * (11 - index), 0);
    const secondDigit = (secondSum * 10) % 11 % 10;
    return firstDigit === digits[9] && secondDigit === digits[10];
}

function isValidCnpj(document) {
    if (document.length !== 14 || /^(\d)\1{13}$/.test(document)) return false;
    const digits = [...document].map(Number);
    const firstWeights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const secondWeights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const digitFor = (values, weights) => {
        const remainder = values.reduce((sum, digit, index) => sum + digit * weights[index], 0) % 11;
        return remainder < 2 ? 0 : 11 - remainder;
    };
    return digitFor(digits.slice(0, 12), firstWeights) === digits[12]
        && digitFor(digits.slice(0, 13), secondWeights) === digits[13];
}

function cleanCustomer(customer) {
    const name = typeof customer?.name === 'string' ? customer.name.trim().replace(/\s+/g, ' ') : '';
    const email = typeof customer?.email === 'string' ? customer.email.trim().toLowerCase() : '';
    const document = typeof customer?.document === 'string' ? customer.document.replace(/\D/g, '') : '';
    const phone = typeof customer?.phone === 'string' ? customer.phone.replace(/\D/g, '') : '';

    if (name.length < 2 || name.length > 120) return { error: 'Informe o nome completo.' };
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Confira o e-mail informado.' };
    if (!(isValidCpf(document) || isValidCnpj(document))) return { error: 'Confira o CPF ou CNPJ informado.' };
    const areaCode = Number(phone.slice(0, 2));
    if (![10, 11].includes(phone.length) || areaCode < 11 || areaCode > 99) return { error: 'Informe um celular válido com DDD.' };

    return { customer: { name, email, document, phone } };
}

function providerChargeError(statusCode, payload, customer) {
    if (statusCode === 400) {
        const errors = payload?.errors && typeof payload.errors === 'object' ? Object.keys(payload.errors) : [];
        const safeFields = errors
            .filter((field) => /^[a-zA-Z0-9_.-]{1,80}$/.test(field))
            .slice(0, 6);
        if (safeFields.length) return `O PinguPag recusou estes campos: ${safeFields.join(', ')}.`;

        const details = [payload?.message, payload?.error, payload?.detail]
            .find((value) => typeof value === 'string' && value.trim());
        if (details) {
            let safeDetail = details.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
            [customer?.name, customer?.email, customer?.document, customer?.phone].forEach((value) => {
                if (value) safeDetail = safeDetail.split(value).join('[dado oculto]');
            });
            safeDetail = safeDetail.replace(/\b\d{10,14}\b/g, '[dado oculto]').slice(0, 180);
            return `O PinguPag recusou a cobrança: ${safeDetail}`;
        }
        return 'O PinguPag recusou os dados da cobrança. Confira valor, e-mail, CPF/CNPJ e celular.';
    }
    if (statusCode === 401) return 'A chave do PinguPag não foi aceita. Confira PINGUPAG_API_KEY na Vercel.';
    if (statusCode === 403) return 'A conta PinguPag não tem autorização para criar essa cobrança.';
    if (statusCode === 404) return 'O endereço da API não foi encontrado. Confira o endpoint indicado pelo PinguPag.';
    if (statusCode === 429) return 'O PinguPag recebeu muitas tentativas. Aguarde um pouco e tente novamente.';
    return 'O PinguPag não conseguiu criar a cobrança agora. Tente novamente mais tarde.';
}

async function createCharge(req, res, apiKey) {
    const amountCents = Number(req.body?.amountCents);
    const customerResult = cleanCustomer(req.body?.customer);
    if (!Number.isInteger(amountCents) || amountCents < 500 || amountCents > 1000000) {
        return sendJson(res, 400, { error: 'Escolha um valor entre R$ 5,00 e R$ 10.000,00.' });
    }
    if (customerResult.error) return sendJson(res, 400, { error: customerResult.error });
    const customer = customerResult.customer;

    const reference = `VAQUINHA-${randomUUID()}`;
    try {
        const { response, payload } = await requestProvider('/gateway/v1/transaction', {
            method: 'POST',
            body: JSON.stringify({
                amount: amountCents,
                currency: 'BRL',
                payment_method: 'pix',
                description: 'Animal',
                reference,
                source: 'api_externa',
                customer
            })
        }, apiKey);

        if (!response.ok) {
            console.error(`PinguPag create request returned HTTP ${response.status}.`);
            return sendJson(res, 502, { error: providerChargeError(response.status, payload, customer) });
        }
        if (payload?.status !== 'success') {
            console.error('PinguPag create request returned an unexpected response status.');
            return sendJson(res, 502, { error: 'O PinguPag respondeu, mas não confirmou a criação do Pix. Confira sua conta e tente novamente.' });
        }

        let qrCode = typeof payload.qr_code === 'string' ? payload.qr_code.trim() : '';
        let qrCodeImage = normalizeQrCodeImage(payload.qr_code_base64);
        if (!qrCodeImage && qrCode.startsWith('data:image/')) {
            qrCodeImage = qrCode;
            qrCode = '';
        }
        if (!qrCode && !qrCodeImage) {
            return sendJson(res, 502, { error: 'O gateway não retornou os dados do QR Code. Tente novamente.' });
        }

        return sendJson(res, 200, {
            reference,
            transactionId: payload.transaction_id ?? payload.id ?? null,
            qrCode,
            qrCodeImage,
            expiresAt: payload.expires_at ?? null
        });
    } catch (error) {
        const message = error?.name === 'AbortError'
            ? 'O gateway demorou para responder. Tente novamente.'
            : 'Não foi possível conectar ao gateway. Tente novamente.';
        return sendJson(res, 502, { error: message });
    }
}

async function checkCharge(req, res, apiKey) {
    const reference = typeof req.body?.reference === 'string' ? req.body.reference.trim() : '';
    if (!/^VAQUINHA-[a-f0-9-]{36}$/i.test(reference)) {
        return sendJson(res, 400, { error: 'Referência de pagamento inválida.' });
    }

    const query = new URLSearchParams({ action: 'list_transactions', external_id: reference });
    try {
        const { response, payload } = await requestProvider(`/gateway/v1/query?${query.toString()}`, {
            method: 'GET'
        }, apiKey);
        if (!response.ok || !payload) {
            return sendJson(res, 502, { error: 'Não foi possível consultar o pagamento agora.' });
        }

        const transactions = Array.isArray(payload)
            ? payload
            : Array.isArray(payload.transactions)
                ? payload.transactions
                : Array.isArray(payload.data)
                    ? payload.data
                    : [payload];
        const transaction = transactions.find((item) => {
            const foundReference = item?.external_id ?? item?.store_reference ?? item?.reference;
            return foundReference && String(foundReference) === reference;
        }) || transactions[0];

        return sendJson(res, 200, {
            status: typeof transaction?.status === 'string' ? transaction.status.toLowerCase() : 'not_found'
        });
    } catch (error) {
        return sendJson(res, 502, { error: 'Não foi possível consultar o pagamento agora.' });
    }
}

module.exports = async function pingupagHandler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Método não permitido.' });
    }

    const apiKey = process.env.PINGUPAG_API_KEY;
    if (!apiKey) {
        return sendJson(res, 503, { error: 'O Pix ainda não está configurado. Tente novamente mais tarde.' });
    }

    if (req.body?.action === 'create') return createCharge(req, res, apiKey);
    if (req.body?.action === 'status') return checkCharge(req, res, apiKey);
    return sendJson(res, 400, { error: 'Ação inválida.' });
};
