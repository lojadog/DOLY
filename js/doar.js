(() => {
    const PAYMENT_STORAGE_KEY = 'vaquinha.campaign.content.v1';
    const CAMPAIGN_DEFAULTS = {
        title: 'Doe e ajude a Milena a salvar animais',
        organizer: 'Milena Protetora',
        cause: 'Proteção animal',
        description: 'A Milena Protetora resgata e cuida de animais. Neste vídeo, ela apresenta um pouco desse trabalho. Sua doação ajuda a apoiar a proteção e o cuidado dos animais.'
    };

    const form = document.getElementById('donation-form');
    const amountStep = document.getElementById('amount-step');
    const identificationStep = document.getElementById('identification-step');
    const messageStep = document.getElementById('message-step');
    const paymentStep = document.getElementById('payment-step');
    const amountInput = document.getElementById('custom-amount');
    const amountButtons = [...document.querySelectorAll('.amount-choice')];
    const amountError = document.getElementById('amount-error');
    const continueButton = document.getElementById('continue-to-identification');
    const backButton = document.getElementById('back-to-amount');
    const continueToMessageButton = document.getElementById('continue-to-message');
    const backToIdentificationButton = document.getElementById('back-to-identification');
    const backToMessageButton = document.getElementById('back-to-message');
    const donorNameInput = document.getElementById('donor-name');
    const cpfInput = document.getElementById('donor-cpf');
    const companyCheckbox = document.getElementById('donate-as-company');
    const donorDocumentLabel = document.querySelector('label[for="donor-cpf"]');
    const phoneInput = document.getElementById('donor-phone');
    const emailInput = document.getElementById('donor-email');
    const termsCheckbox = document.getElementById('terms-consent');
    const termsError = document.getElementById('terms-error');
    const pixConfigError = document.getElementById('pix-config-error');
    const donationMessageInput = document.getElementById('donation-message');
    const qrContainer = document.getElementById('pix-qr-code');
    const pixCodeInput = document.getElementById('pix-copy-code');
    const pixBeneficiary = document.getElementById('pix-beneficiary');
    const copyPixButton = document.getElementById('copy-pix-code');
    const copyPixStatus = document.getElementById('copy-pix-status');
    const pixPaymentStatus = document.getElementById('pix-payment-status');
    const contributeButton = form.querySelector('.contribute-button');
    let selectedSuggestedAmount = 50;
    let paymentStatusTimer = null;
    let qrAngularScope = null;

    const selectedPayment = () => document.querySelector('.payment-choice[aria-pressed="true"]');
    const currency = (value) => new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);

    function currentAmount() {
        return amountInput.value === '' ? selectedSuggestedAmount : Number(amountInput.value);
    }

    function readPaymentSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem(PAYMENT_STORAGE_KEY) || '{}');
            const previousDescription = `${settings.title || ''} ${settings.description || ''}`;
            if (/câncer|cancer|tumor/i.test(previousDescription)) {
                Object.assign(settings, CAMPAIGN_DEFAULTS, { photo: '' });
                localStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(settings));
            }
            return settings;
        } catch (error) {
            return {};
        }
    }

    function applyCampaignHeader(settings) {
        const values = [
            ['donation-campaign-title', settings.title],
            ['donation-campaign-organizer', settings.organizer],
            ['donation-campaign-cause', settings.cause]
        ];
        values.forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element && value) element.textContent = value;
        });
        if (settings.title) document.title = `Doar | ${settings.title}`;
    }

    applyCampaignHeader(readPaymentSettings());

    function validateAmount() {
        const amount = currentAmount();
        if (!Number.isFinite(amount) || amount < 5) {
            amountError.textContent = 'O valor mínimo para doar é R$ 5,00.';
            amountError.hidden = false;
            amountInput.focus();
            return null;
        }
        if (amount > 10000) {
            amountError.textContent = 'O valor máximo para doar é R$ 10.000,00.';
            amountError.hidden = false;
            amountInput.focus();
            return null;
        }
        amountError.hidden = true;
        return amount;
    }

    function tlv(id, value) {
        const text = String(value);
        const length = new TextEncoder().encode(text).length;
        return `${id}${String(length).padStart(2, '0')}${text}`;
    }

    function normalizeMerchantText(value, maxLength) {
        return String(value)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toUpperCase()
            .replace(/[^A-Z0-9 .-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, maxLength);
    }

    function crc16(payload) {
        let crc = 0xffff;
        for (const byte of new TextEncoder().encode(payload)) {
            crc ^= byte << 8;
            for (let bit = 0; bit < 8; bit += 1) {
                crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
            }
        }
        return crc.toString(16).toUpperCase().padStart(4, '0');
    }

    function buildPixPayload(amount, settings) {
        if (settings.paymentMode === 'gateway') {
            const gateway = settings.gatewayName || 'O gateway escolhido';
            throw new Error(`${gateway} precisa de integração no servidor para gerar cobranças.`);
        }

        const key = String(settings.pixKey || '').trim();
        const name = normalizeMerchantText(settings.pixName || '', 25);
        const city = normalizeMerchantText(settings.pixCity || '', 15);
        if (!key || !name || !city) throw new Error('Os dados Pix do recebedor ainda não foram configurados.');

        const merchantAccount = tlv('00', 'br.gov.bcb.pix') + tlv('01', key);
        const additionalData = tlv('05', '***');
        const payload = [
            tlv('00', '01'),
            tlv('01', '11'),
            tlv('26', merchantAccount),
            tlv('52', '0000'),
            tlv('53', '986'),
            tlv('54', Number(amount).toFixed(2)),
            tlv('58', 'BR'),
            tlv('59', name),
            tlv('60', city),
            tlv('62', additionalData),
            '6304'
        ].join('');
        return payload + crc16(payload);
    }

    function renderPixCode(payload) {
        qrContainer.replaceChildren();
        try {
            const angular = window.angular;
            const appElement = document.querySelector('[ng-app]');
            const injector = angular && appElement ? angular.element(appElement).injector() : null;
            if (!injector) throw new Error('Gerador de QR indisponível.');

            if (qrAngularScope) qrAngularScope.$destroy();
            qrAngularScope = injector.get('$rootScope').$new();
            const qrcode = document.createElement('qrcode-generator');
            qrcode.setAttribute('url', payload);
            const linkedQrCode = injector.get('$compile')(qrcode)(qrAngularScope);
            qrContainer.appendChild(linkedQrCode[0]);
            return;
        } catch (error) {
            const notice = document.createElement('p');
            notice.className = 'pix-qr-fallback';
            notice.textContent = 'O QR visual não carregou. Copie o código Pix abaixo para pagar no aplicativo do seu banco.';
            qrContainer.appendChild(notice);
        }
    }

    async function pingupagRequest(payload) {
        const response = await fetch('/api/pingupag', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) {
            throw new Error(result?.error || 'Não foi possível falar com o gateway. Tente novamente.');
        }
        return result;
    }

    function renderGatewayPix(charge) {
        if (qrAngularScope) {
            qrAngularScope.$destroy();
            qrAngularScope = null;
        }
        qrContainer.replaceChildren();
        if (charge.qrCodeImage) {
            const image = document.createElement('img');
            image.src = charge.qrCodeImage;
            image.alt = 'QR Code Pix para a doação';
            image.addEventListener('error', () => {
                if (charge.qrCode) {
                    renderPixCode(charge.qrCode);
                    return;
                }
                const notice = document.createElement('p');
                notice.className = 'pix-qr-fallback';
                notice.textContent = 'O QR Code não veio em um formato válido. Copie o código Pix abaixo para pagar.';
                qrContainer.replaceChildren(notice);
            }, { once: true });
            qrContainer.appendChild(image);
        } else if (charge.qrCode) {
            renderPixCode(charge.qrCode);
        } else {
            throw new Error('O gateway não retornou um QR Code Pix.');
        }

        pixCodeInput.value = charge.qrCode || '';
        pixBeneficiary.textContent = 'Animais';
        pixPaymentStatus.hidden = false;
        pixPaymentStatus.classList.remove('is-success', 'is-error');
        pixPaymentStatus.textContent = 'Aguardando a confirmação do pagamento...';
    }

    function stopPaymentStatusPolling() {
        if (paymentStatusTimer !== null) {
            window.clearInterval(paymentStatusTimer);
            paymentStatusTimer = null;
        }
    }

    function startPaymentStatusPolling(reference) {
        stopPaymentStatusPolling();
        let checking = false;
        const checkStatus = async () => {
            if (checking) return;
            checking = true;
            try {
                const result = await pingupagRequest({ action: 'status', reference });
                const status = String(result.status || '').toLowerCase();
                if (status === 'approved') {
                    pixPaymentStatus.textContent = 'Pagamento confirmado. Muito obrigada pela sua doação!';
                    pixPaymentStatus.classList.add('is-success');
                    pixPaymentStatus.classList.remove('is-error');
                    stopPaymentStatusPolling();
                } else if (['failed', 'refunded', 'chargeback'].includes(status)) {
                    pixPaymentStatus.textContent = 'Este Pix não foi aprovado. Confira o status no aplicativo do seu banco.';
                    pixPaymentStatus.classList.add('is-error');
                    pixPaymentStatus.classList.remove('is-success');
                    stopPaymentStatusPolling();
                } else {
                    pixPaymentStatus.textContent = 'Aguardando a confirmação do pagamento...';
                }
            } catch (error) {
                pixPaymentStatus.textContent = 'Ainda não foi possível consultar o pagamento. O Pix continua disponível acima.';
            } finally {
                checking = false;
            }
        };

        checkStatus();
        paymentStatusTimer = window.setInterval(checkStatus, 8000);
    }

    amountButtons.forEach((button) => {
        button.addEventListener('click', () => {
            selectedSuggestedAmount = Number(button.dataset.amount);
            amountInput.value = '';
            amountButtons.forEach((choice) => {
                const selected = choice === button;
                choice.classList.toggle('is-selected', selected);
                choice.setAttribute('aria-pressed', String(selected));
            });
            amountError.hidden = true;
        });
    });

    amountInput.addEventListener('input', () => {
        const value = Number(amountInput.value);
        selectedSuggestedAmount = null;
        amountButtons.forEach((button) => {
            const selected = amountInput.value !== '' && Number(button.dataset.amount) === value;
            button.classList.toggle('is-selected', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        const matchingPreset = amountButtons.find((button) => amountInput.value !== '' && Number(button.dataset.amount) === value);
        if (matchingPreset) selectedSuggestedAmount = Number(matchingPreset.dataset.amount);
        amountError.hidden = true;
    });

    continueButton.addEventListener('click', () => {
        if (validateAmount() === null || !selectedPayment()) return;
        amountStep.hidden = true;
        identificationStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        donorNameInput.focus({ preventScroll: true });
    });

    backButton.addEventListener('click', () => {
        identificationStep.hidden = true;
        amountStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    continueToMessageButton.addEventListener('click', () => {
        const requiredFields = [donorNameInput, cpfInput, phoneInput, emailInput];
        const invalidField = requiredFields.find((field) => !field.checkValidity());
        if (invalidField) {
            invalidField.reportValidity();
            return;
        }
        identificationStep.hidden = true;
        messageStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        donationMessageInput.focus({ preventScroll: true });
    });

    backToIdentificationButton.addEventListener('click', () => {
        messageStep.hidden = true;
        identificationStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    backToMessageButton.addEventListener('click', () => {
        stopPaymentStatusPolling();
        paymentStep.hidden = true;
        messageStep.hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    companyCheckbox.addEventListener('change', () => {
        donorDocumentLabel.firstChild.textContent = companyCheckbox.checked ? 'CNPJ' : 'CPF';
        cpfInput.maxLength = companyCheckbox.checked ? 18 : 14;
        cpfInput.value = '';
        cpfInput.setCustomValidity('');
    });

    cpfInput.addEventListener('input', () => {
        const isCompany = companyCheckbox.checked;
        const digits = cpfInput.value.replace(/\D/g, '').slice(0, isCompany ? 14 : 11);
        if (isCompany) {
            cpfInput.value = digits
                .replace(/^(\d{2})(\d)/, '$1.$2')
                .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
                .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
            cpfInput.setCustomValidity(digits.length === 14 ? '' : 'Informe os 14 números do CNPJ.');
        } else {
            cpfInput.value = digits
                .replace(/^(\d{3})(\d)/, '$1.$2')
                .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
                .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d{1,2})$/, '$1.$2.$3-$4');
            cpfInput.setCustomValidity(digits.length === 11 ? '' : 'Informe os 11 números do CPF.');
        }
    });

    phoneInput.addEventListener('input', () => {
        const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        if (digits.length > 10) {
            phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        } else if (digits.length > 6) {
            phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        } else if (digits.length > 2) {
            phoneInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        } else {
            phoneInput.value = digits;
        }
        phoneInput.setCustomValidity(digits.length >= 10 ? '' : 'Informe um celular com DDD.');
    });

    termsCheckbox.addEventListener('change', () => {
        if (termsCheckbox.checked) termsError.hidden = true;
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!termsCheckbox.checked) {
            termsError.hidden = false;
            termsCheckbox.focus();
            return;
        }
        termsError.hidden = true;

        const amount = validateAmount();
        if (amount === null) return;

        const originalButtonText = contributeButton.textContent;
        contributeButton.disabled = true;
        contributeButton.textContent = 'Gerando Pix...';
        try {
            const settings = readPaymentSettings();
            if (settings.paymentMode === 'pix-key') {
                stopPaymentStatusPolling();
                const payload = buildPixPayload(amount, settings);
                renderPixCode(payload);
                pixCodeInput.value = payload;
                pixBeneficiary.textContent = `Recebedor: ${normalizeMerchantText(settings.pixName, 25)} — ${normalizeMerchantText(settings.pixCity, 15)}`;
                pixPaymentStatus.hidden = true;
            } else {
                const charge = await pingupagRequest({
                    action: 'create',
                    amountCents: Math.round(amount * 100),
                    customer: {
                        name: donorNameInput.value.trim(),
                        email: emailInput.value.trim(),
                        document: cpfInput.value,
                        phone: phoneInput.value
                    }
                });
                renderGatewayPix(charge);
                startPaymentStatusPolling(charge.reference);
            }
            pixConfigError.hidden = true;
            paymentStep.hidden = false;
            messageStep.hidden = true;
            copyPixStatus.textContent = '';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (error) {
            pixConfigError.textContent = error.message;
            pixConfigError.hidden = false;
        } finally {
            contributeButton.disabled = false;
            contributeButton.textContent = originalButtonText;
        }
    });

    copyPixButton.addEventListener('click', async () => {
        const value = pixCodeInput.value;
        if (!value) return;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(value);
            } else {
                pixCodeInput.focus();
                pixCodeInput.select();
                document.execCommand('copy');
            }
            copyPixStatus.textContent = 'Código Pix copiado.';
        } catch (error) {
            copyPixStatus.textContent = 'Selecione o código acima e copie.';
            pixCodeInput.focus();
            pixCodeInput.select();
        }
    });
})();
