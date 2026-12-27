(() => {
    const STORAGE_KEY = 'vaquinha.campaign.content.v1';
    const PANEL_PASSWORD = 'vasco007@1316';
    const loginForm = document.getElementById('panel-login-form');
    const passwordInput = document.getElementById('panel-password');
    const loginError = document.getElementById('login-error');

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (passwordInput.value === PANEL_PASSWORD) {
            document.getElementById('panel-login').hidden = true;
            document.getElementById('admin-app').hidden = false;
            passwordInput.value = '';
            return;
        }
        loginError.textContent = 'Senha incorreta. Tente novamente.';
        passwordInput.select();
    });

    passwordInput.addEventListener('input', () => {
        loginError.textContent = '';
    });

    const defaults = {
        title: 'Doe e ajude a Milena a salvar animais',
        organizer: 'Milena Protetora',
        cause: 'Proteção animal',
        description: 'A Milena Protetora resgata e cuida de animais. Neste vídeo, ela apresenta um pouco desse trabalho. Sua doação ajuda a apoiar a proteção e o cuidado dos animais.',
        photo: '',
        pixKey: '',
        pixName: '',
        pixCity: '',
        paymentMode: 'pix-key',
        gatewayName: ''
    };

    const form = document.getElementById('campaign-editor');
    const titleInput = document.getElementById('campaign-title');
    const organizerInput = document.getElementById('campaign-organizer');
    const causeInput = document.getElementById('campaign-cause');
    const descriptionInput = document.getElementById('campaign-description');
    const photoInput = document.getElementById('campaign-photo');
    const pixKeyInput = document.getElementById('pix-key');
    const pixNameInput = document.getElementById('pix-name');
    const pixCityInput = document.getElementById('pix-city');
    const paymentModeInput = document.getElementById('payment-mode');
    const gatewayNameInput = document.getElementById('gateway-name');
    const gatewaySettings = document.getElementById('gateway-settings');
    const photoPreviewWrap = document.getElementById('photo-preview-wrap');
    const photoPreview = document.getElementById('photo-preview');
    const status = document.getElementById('editor-status');
    const resetButton = document.getElementById('reset-campaign');
    const removePhotoButton = document.getElementById('remove-photo');
    let currentPhoto = '';

    function readSavedContent() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return { ...defaults };

            const storedContent = JSON.parse(saved);
            const content = { ...defaults, ...storedContent };
            const previousDescription = `${storedContent.title || ''} ${storedContent.description || ''}`;
            if (/câncer|cancer|tumor/i.test(previousDescription)) {
                Object.assign(content, {
                    title: defaults.title,
                    organizer: defaults.organizer,
                    cause: defaults.cause,
                    description: defaults.description,
                    photo: ''
                });
                localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
            }
            return content;
        } catch (error) {
            return { ...defaults };
        }
    }

    function renderPreview(content) {
        document.getElementById('preview-campaign-title').textContent = content.title;
        document.getElementById('preview-organizer').textContent = content.organizer;
        document.getElementById('preview-cause').textContent = content.cause;
        document.getElementById('preview-description').textContent = content.description;

        const previewPhoto = document.getElementById('preview-photo');
        previewPhoto.hidden = !content.photo;
        if (content.photo) {
            previewPhoto.src = content.photo;
            previewPhoto.alt = content.title ? `Foto da campanha ${content.title}` : 'Foto da campanha';
        } else {
            previewPhoto.removeAttribute('src');
        }
    }

    function loadEditor(content) {
        titleInput.value = content.title;
        organizerInput.value = content.organizer;
        causeInput.value = content.cause;
        descriptionInput.value = content.description;
        pixKeyInput.value = content.pixKey || '';
        pixNameInput.value = content.pixName || '';
        pixCityInput.value = content.pixCity || '';
        paymentModeInput.value = content.paymentMode || 'pix-key';
        gatewayNameInput.value = content.gatewayName || '';
        gatewaySettings.hidden = paymentModeInput.value !== 'gateway';
        currentPhoto = content.photo || '';
        photoPreviewWrap.hidden = !currentPhoto;
        if (currentPhoto) photoPreview.src = currentPhoto;
        renderPreview(content);
    }

    function compressImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Não foi possível abrir essa imagem.'));
            reader.onload = () => {
                const image = new Image();
                image.onerror = () => reject(new Error('Esse arquivo não parece ser uma imagem válida.'));
                image.onload = () => {
                    const maxSide = 1500;
                    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(image.width * scale));
                    canvas.height = Math.max(1, Math.round(image.height * scale));
                    const context = canvas.getContext('2d');
                    if (!context) {
                        reject(new Error('Não foi possível preparar essa imagem.'));
                        return;
                    }
                    context.drawImage(image, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', 0.84));
                };
                image.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function getFormContent() {
        return {
            title: titleInput.value.trim(),
            organizer: organizerInput.value.trim(),
            cause: causeInput.value.trim(),
            description: descriptionInput.value.trim(),
            photo: currentPhoto,
            pixKey: pixKeyInput.value.trim(),
            pixName: pixNameInput.value.trim(),
            pixCity: pixCityInput.value.trim(),
            paymentMode: paymentModeInput.value,
            gatewayName: gatewayNameInput.value.trim()
        };
    }

    paymentModeInput.addEventListener('change', () => {
        gatewaySettings.hidden = paymentModeInput.value !== 'gateway';
    });

    photoInput.addEventListener('change', async () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            status.textContent = 'Escolha um arquivo de imagem.';
            photoInput.value = '';
            return;
        }

        status.textContent = 'Preparando a foto…';
        try {
            currentPhoto = await compressImage(file);
            photoPreview.src = currentPhoto;
            photoPreviewWrap.hidden = false;
            status.textContent = 'Foto pronta para salvar.';
        } catch (error) {
            status.textContent = error.message;
        }
    });

    removePhotoButton.addEventListener('click', () => {
        currentPhoto = '';
        photoInput.value = '';
        photoPreview.removeAttribute('src');
        photoPreviewWrap.hidden = true;
        status.textContent = 'Foto removida. Salve para aplicar essa alteração.';
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const content = getFormContent();
        if (content.paymentMode === 'pix-key') {
            const missingField = [
                [pixKeyInput, content.pixKey],
                [pixNameInput, content.pixName],
                [pixCityInput, content.pixCity]
            ].find(([, value]) => !value);

            if (missingField) {
                status.textContent = 'Preencha a chave Pix, o nome e a cidade do recebedor para habilitar o QR Code.';
                missingField[0].focus();
                return;
            }
        }

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
            renderPreview(content);
            status.textContent = 'Alterações salvas neste navegador.';
        } catch (error) {
            status.textContent = 'Não foi possível salvar. Tente uma imagem menor.';
        }
    });

    resetButton.addEventListener('click', () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
            photoInput.value = '';
            loadEditor({ ...defaults });
            status.textContent = 'Conteúdo original restaurado neste navegador.';
        } catch (error) {
            status.textContent = 'Não foi possível restaurar o conteúdo.';
        }
    });

    loadEditor(readSavedContent());
})();
