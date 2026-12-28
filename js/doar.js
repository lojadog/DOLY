<!doctype html>
<html lang="pt-BR" ng-app="app">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Doar | Doe e ajude a Milena a salvar animais</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Rubik:400,500,600,700">
    <link rel="stylesheet" href="css/all.min.css">
    <link rel="stylesheet" href="css/doar.css">
</head>
<body>
    <header class="donation-header">
        <div class="campaign-name" id="donation-campaign-title">Doe e ajude a Milena a salvar animais</div>
        <div class="campaign-details">
            <span><i class="fa-solid fa-user" aria-hidden="true"></i> <span id="donation-campaign-organizer">Milena Protetora</span></span>
            <span><i class="fa-solid fa-heart" aria-hidden="true"></i> <span id="donation-campaign-cause">Proteção animal</span></span>
        </div>
    </header>

    <main class="donation-page">
        <form id="donation-form" novalidate>
            <div id="amount-step">
                <section class="donation-card amount-card" aria-labelledby="amount-title">
                    <h1 id="amount-title" class="card-title">Com quanto você deseja contribuir?</h1>
                    <div class="suggested-amounts" role="group" aria-label="Valores sugeridos">
                        <button class="amount-choice is-selected" type="button" data-amount="50" aria-pressed="true">R$ 50</button>
                        <button class="amount-choice" type="button" data-amount="100" aria-pressed="false">R$ 100</button>
                        <button class="amount-choice" type="button" data-amount="200" aria-pressed="false">R$ 200</button>
                    </div>
                    <label class="custom-amount-label" for="custom-amount">
                        <input id="custom-amount" name="amount" type="number" min="5" max="10000" step="0.01" inputmode="decimal" placeholder="Outro Valor" required>
                    </label>
                    <p class="amount-limit">Valor mínimo: <strong>R$ 5,00</strong></p>
                    <p id="amount-error" class="field-error" role="alert" hidden></p>
                </section>

                <section class="donation-card payment-card" aria-labelledby="payment-title">
                    <h2 id="payment-title" class="card-title">Escolha como doar</h2>
                    <div class="payment-choices" role="group" aria-label="Forma de pagamento">
                        <button class="payment-choice is-selected" type="button" data-payment="Pix" aria-pressed="true">
                            <i class="fa-brands fa-pix pix-icon" aria-hidden="true"></i>
                            <span>Pix</span>
                        </button>
                    </div>
                    <p class="payment-limit">Valor máximo: <strong>R$ 10.000,00</strong></p>
                    <p class="payment-description">A opção mais rápida! Pagamento direto no app do seu banco, via QR Code ou Chave Pix.</p>
                </section>

                <div class="next-step-row">
                    <button id="continue-to-identification" class="next-step-button" type="button">Próximo Passo</button>
                </div>
            </div>

            <div id="identification-step" hidden>
                <section class="donation-card identification-card" aria-labelledby="identification-title">
                    <h2 id="identification-title" class="card-title">Identificação</h2>

                    <p class="identity-data-note">Nome, e-mail, CPF/CNPJ e celular serão enviados ao PinguPag para criar a cobrança Pix.</p>
                    <div class="identity-field">
                        <label class="identity-label" for="donor-name">Nome Completo<span class="required-mark">*</span></label>
                        <input class="identity-input" id="donor-name" name="donorName" type="text" autocomplete="name" placeholder="Nome completo como consta em seu CPF" required>
                    </div>

                    <div class="identity-row">
                        <div class="identity-field">
                            <label class="identity-label" for="donor-cpf">CPF<span class="required-mark">*</span></label>
                            <input class="identity-input" id="donor-cpf" name="cpf" type="text" inputmode="numeric" autocomplete="off" maxlength="14" required>
                        </div>
                        <div class="identity-field">
                            <label class="identity-label" for="donor-phone">Celular<span class="required-mark">*</span></label>
                            <input class="identity-input" id="donor-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="15" placeholder="Informe o seu celular" required>
                        </div>
                    </div>

                    <label class="identity-checkbox" for="hide-donor-name">
                        <input id="hide-donor-name" name="hideName" type="checkbox">
                        <span>Não divulgar meu nome na lista de doadores.</span>
                    </label>

                    <div class="identity-field email-field">
                        <label class="identity-label" for="donor-email">E-mail<span class="required-mark">*</span></label>
                        <input class="identity-input" id="donor-email" name="email" type="email" autocomplete="email" placeholder="Informe o seu melhor e-mail" required>
                    </div>

                    <label class="identity-checkbox company-checkbox" for="donate-as-company">
                        <input id="donate-as-company" name="company" type="checkbox">
                        <span>Quero doar em nome da minha empresa.</span>
                    </label>
                </section>

                <div class="step-navigation">
                    <button id="back-to-amount" class="back-step-button" type="button">Voltar</button>
                    <button id="continue-to-message" class="next-step-button" type="button">Próximo Passo</button>
                </div>
            </div>

            <div id="message-step" hidden>
                <section class="donation-card message-card" aria-labelledby="message-title">
                    <h2 id="message-title" class="card-title">Deixe sua mensagem de apoio (opcional)</h2>
                    <textarea id="donation-message" name="message" maxlength="1000" aria-label="Mensagem de apoio opcional"></textarea>
                </section>

                <div class="consent-list">
                    <label class="identity-checkbox consent-checkbox" for="terms-consent">
                        <input id="terms-consent" name="terms" type="checkbox">
                        <span>Concordo com os <a href="https://campanhadobem.com.br/termos-doador" target="_blank" rel="noopener noreferrer">termos de uso</a>.</span>
                    </label>
                    <p id="terms-error" class="field-error terms-error" role="alert" hidden>Você precisa concordar com os termos de uso para continuar.</p>

                    <label class="identity-checkbox consent-checkbox" for="news-consent">
                        <input id="news-consent" name="news" type="checkbox">
                        <span>Aceito receber notícias, promoções e novidades da Campanha do Bem.</span>
                    </label>
                </div>

                <button class="contribute-button" type="submit"><i class="fa-solid fa-thumbs-up" aria-hidden="true"></i> CONTRIBUIR</button>
                <p id="pix-config-error" class="field-error pix-config-error" role="alert" hidden></p>
                <div class="message-back-row">
                    <button id="back-to-identification" class="back-step-button" type="button">Voltar</button>
                </div>
            </div>

            <div id="payment-step" hidden>
                <section class="donation-card pix-payment-card" aria-labelledby="pix-payment-title">
                    <h2 id="pix-payment-title" class="card-title">Pague com Pix</h2>
                    <p class="pix-instructions">Escaneie o QR Code com o aplicativo do seu banco ou copie o código Pix.</p>
                    <div id="pix-qr-code" class="pix-qr-code" aria-label="QR Code Pix"></div>
                    <p id="pix-beneficiary" class="pix-beneficiary"></p>
                    <label class="pix-copy-label" for="pix-copy-code">Pix copia e cola</label>
                    <textarea id="pix-copy-code" class="pix-copy-code" readonly></textarea>
                    <button id="copy-pix-code" class="copy-pix-button" type="button">Copiar código Pix</button>
                    <p id="copy-pix-status" class="copy-pix-status" role="status" aria-live="polite"></p>
                    <p id="pix-payment-status" class="pix-payment-status" role="status" aria-live="polite" hidden></p>
                </section>
                <div class="message-back-row">
                    <button id="back-to-message" class="back-step-button" type="button">Voltar</button>
                </div>
            </div>
        </form>
    </main>

    <script src="js/app.js"></script>
    <script src="js/qrcode.js?v=pix-qr-2"></script>
    <script src="js/doar.js?v=pix-qr-2"></script>
</body>
</html>
