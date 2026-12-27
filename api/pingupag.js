const { randomUUID } = require('node:crypto');

const API_BASE_URL = 'https://pagamento-processador.org.ua';
const REQUEST_TIMEOUT_MS = 15000;

function sendJson(res, statusCode, payload) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(statusCode).json(payload);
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

function cleanCustomer(customer) {
    const name = typeof customer?.name === 'string' ? customer.name.trim().replace(/\s+/g, ' ') : '';
    const email = typeof customer?.email === 'string' ? customer.email.trim().toLowerCase() : '';
    const document = typeof customer?.document === 'string' ? customer.document.replace(/\D/g, '') : '';
    const phone = typeof customer?.phone === 'string' ? customer.phone.replace(/\D/g, '') : '';

    if (name.length < 2 || name.length > 120) return null;
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    if (![11, 14].includes(document.length)) return null;
    if (![10, 11].includes(phone.length)) return null;

    return { name, email, document, phone };
}

function providerChargeError(statusCode) {
    if (statusCode === 400) return 'O PinguPag recusou os dados da cobrança. Confira valor, e-mail, CPF/CNPJ e celular.';
    if (statusCode === 401) return 'A chave do PinguPag não foi aceita. Confira PINGUPAG_API_KEY na Vercel.';
    if (statusCode === 403) return 'A conta PinguPag não tem autorização para criar essa cobrança.';
    if (statusCode === 404) return 'O endereço da API não foi encontrado. Confira o endpoint indicado pelo PinguPag.';
    if (statusCode === 429) return 'O PinguPag recebeu muitas tentativas. Aguarde um pouco e tente novamente.';
    return 'O PinguPag não conseguiu criar a cobrança agora. Tente novamente mais tarde.';
}

async function createCharge(req, res, apiKey) {
    const amountCents = Number(req.body?.amountCents);
    const customer = cleanCustomer(req.body?.customer);
    if (!Number.isInteger(amountCents) || amountCents < 500 || amountCents > 1000000) {
        return sendJson(res, 400, { error: 'Escolha um valor entre R$ 5,00 e R$ 10.000,00.' });
    }
    if (!customer) {
        return sendJson(res, 400, { error: 'Confira nome, e-mail, CPF/CNPJ e celular.' });
    }

    const reference = `VAQUINHA-${randomUUID()}`;
    try {
        const { response, payload } = await requestProvider('/gateway/v1/transaction', {
            method: 'POST',
            body: JSON.stringify({
                amount: amountCents,
                currency: 'BRL',
                payment_method: 'pix',
                description: 'Doação para a campanha da Milena Protetora',
                reference,
                source: 'api_externa',
                customer
            })
        }, apiKey);

        if (!response.ok) {
            console.error(`PinguPag create request returned HTTP ${response.status}.`);
            return sendJson(res, 502, { error: providerChargeError(response.status) });
        }
        if (payload?.status !== 'success') {
            console.error('PinguPag create request returned an unexpected response status.');
            return sendJson(res, 502, { error: 'O PinguPag respondeu, mas não confirmou a criação do Pix. Confira sua conta e tente novamente.' });
        }

        const qrCode = typeof payload.qr_code === 'string' ? payload.qr_code : '';
        const qrCodeImage = typeof payload.qr_code_base64 === 'string' && payload.qr_code_base64.startsWith('data:image/')
            ? payload.qr_code_base64
            : '';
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
