(() => {
    const STORAGE_KEY = 'vaquinha.campaign.content.v1';
    const campaignDefaults = {
        title: 'Doe e ajude a Milena a salvar animais',
        organizer: 'Milena Protetora',
        cause: 'Proteção animal',
        description: 'A Milena Protetora resgata e cuida de animais. Neste vídeo, ela apresenta um pouco desse trabalho. Sua doação ajuda a apoiar a proteção e o cuidado dos animais.'
    };

    function readCampaignContent() {
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);
            if (!saved) return null;

            const content = JSON.parse(saved);
            const previousDescription = `${content.title || ''} ${content.description || ''}`;
            if (/câncer|cancer|tumor/i.test(previousDescription)) {
                const migratedContent = {
                    ...content,
                    ...campaignDefaults,
                    photo: ''
                };
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedContent));
                return migratedContent;
            }
            return content;
        } catch (error) {
            return null;
        }
    }

    function setDirectText(parent, value) {
        if (!parent) return;
        const textNode = [...parent.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
        if (textNode) {
            textNode.textContent = value;
        } else {
            parent.appendChild(document.createTextNode(value));
        }
    }

    function applyCampaignContent(content) {
        if (!content) return;

        const title = document.querySelector('.page-header h1');
        const organizer = document.querySelector('.page-header [title="Autor"]');
        const cause = document.querySelector('.page-header [title="Causa"]');
        const description = document.querySelector('#sobre .tab-pane > p');

        if (title && content.title) title.textContent = content.title;
        if (organizer && content.organizer) setDirectText(organizer, content.organizer);
        if (cause && content.cause) setDirectText(cause, ` ${content.cause}`);
        if (description && typeof content.description === 'string') {
            description.textContent = content.description;
            description.style.whiteSpace = 'pre-line';
        }

        const gallery = document.querySelector('campanha-galeria');
        const galleryContainer = gallery ? gallery.parentElement : null;
        let photo = document.getElementById('campaign-cover-photo');
        if (content.photo && galleryContainer) {
            if (!photo) {
                photo = document.createElement('img');
                photo.id = 'campaign-cover-photo';
                photo.className = 'campaign-cover-photo';
                photo.loading = 'lazy';
                galleryContainer.appendChild(photo);
            }
            photo.src = content.photo;
            photo.alt = content.title ? `Foto da campanha ${content.title}` : 'Foto da campanha';
            gallery.hidden = true;
            gallery.style.display = 'none';
        } else if (photo) {
            photo.remove();
            if (gallery) {
                gallery.hidden = false;
                gallery.style.removeProperty('display');
            }
        }
    }

    applyCampaignContent(readCampaignContent());

    const exitDonationModal = document.getElementById('exit-donation-modal');
    if (exitDonationModal) {
        const exitDonationDialog = exitDonationModal.querySelector('.exit-donation-dialog');
        const exitDonationCloseButtons = [...exitDonationModal.querySelectorAll('[data-modal-close]')];
        const pageWrapper = document.getElementById('main-wrapper');
        const exitDonationSessionKey = 'vaquinha.exit-donation-modal-shown.v1';
        let previousFocus = null;
        let previousPageAriaHidden = null;

        function showExitDonationModal() {
            if (exitDonationModal.hidden === false) return;

            try {
                if (window.sessionStorage.getItem(exitDonationSessionKey)) return;
                window.sessionStorage.setItem(exitDonationSessionKey, '1');
            } catch (error) {
                // Still show the modal if session storage is unavailable.
            }

            previousFocus = document.activeElement;
            previousPageAriaHidden = pageWrapper ? pageWrapper.getAttribute('aria-hidden') : null;
            if (pageWrapper) pageWrapper.setAttribute('aria-hidden', 'true');
            exitDonationModal.hidden = false;
            document.body.classList.add('exit-donation-open');
            exitDonationModal.querySelector('.exit-donation-close').focus();
        }

        function closeExitDonationModal() {
            if (exitDonationModal.hidden) return;

            exitDonationModal.hidden = true;
            document.body.classList.remove('exit-donation-open');
            if (pageWrapper) {
                if (previousPageAriaHidden === null) pageWrapper.removeAttribute('aria-hidden');
                else pageWrapper.setAttribute('aria-hidden', previousPageAriaHidden);
            }
            if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
        }

        exitDonationCloseButtons.forEach((button) => {
            button.addEventListener('click', closeExitDonationModal);
        });

        document.addEventListener('keydown', (event) => {
            if (exitDonationModal.hidden) return;

            if (event.key === 'Escape') {
                closeExitDonationModal();
                return;
            }

            if (event.key === 'Tab') {
                const focusable = [...exitDonationDialog.querySelectorAll('a[href], button:not([disabled])')];
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        });

        document.addEventListener('mouseout', (event) => {
            const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            const isLeavingPageTop = !event.relatedTarget && event.clientY <= 0;
            if (isDesktopPointer && isLeavingPageTop) showExitDonationModal();
        });
    }

    const campaignVideo = document.querySelector('.campaign-video');
    if (campaignVideo) {
        campaignVideo.addEventListener('contextmenu', (event) => event.preventDefault());

        const soundButton = document.querySelector('.campaign-video-sound');
        if (soundButton) soundButton.hidden = true;

        const audioAutoplay = campaignVideo.play();
        if (audioAutoplay && typeof audioAutoplay.catch === 'function') {
            audioAutoplay.catch(() => {
                campaignVideo.muted = true;
                const mutedAutoplay = campaignVideo.play();
                if (mutedAutoplay && typeof mutedAutoplay.catch === 'function') mutedAutoplay.catch(() => {});
                if (soundButton) {
                    const label = soundButton.querySelector('span');
                    if (label) label.textContent = 'Ativar som';
                    soundButton.hidden = false;
                }
            });
        }

        if (soundButton) {
            soundButton.addEventListener('click', () => {
                campaignVideo.muted = false;
                const playWithSound = campaignVideo.play();
                if (playWithSound && typeof playWithSound.then === 'function') {
                    playWithSound.then(() => {
                        soundButton.hidden = true;
                    }).catch(() => {
                        campaignVideo.muted = true;
                        const label = soundButton.querySelector('span');
                        if (label) label.textContent = 'Toque para reproduzir';
                    });
                } else {
                    soundButton.hidden = true;
                }
            });

            campaignVideo.addEventListener('volumechange', () => {
                if (!campaignVideo.muted && campaignVideo.volume > 0) soundButton.hidden = true;
            });
        }
    }

    window.addEventListener('storage', (event) => {
        if (event.key !== STORAGE_KEY) return;
        if (!event.newValue) {
            window.location.reload();
            return;
        }
        try {
            applyCampaignContent(JSON.parse(event.newValue));
        } catch (error) {
            // Keep the current page content if a saved value is malformed.
        }
    });
})();
