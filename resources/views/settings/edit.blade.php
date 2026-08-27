<x-layouts.app title="Cobravia | Configurações">
    <header><div><h1>Configurações</h1><p>Configure pagamentos, envio de e-mails e lembretes.</p></div></header>
    <form method="post" action="{{ route('settings.update') }}" class="settings">
        @csrf @method('put')
        <section class="card"><h2>Provedor e remetente</h2>
            <div class="form-grid labeled-form">
                <label>Provedor<select name="provider"><option value="smtp" @selected($setting->provider==='smtp')>SMTP próprio</option><option value="resend" @selected($setting->provider==='resend')>Resend API</option></select></label>
                <label>Nome do remetente<input name="sender_name" value="{{ old('sender_name',$setting->sender_name) }}" required></label>
                <label>E-mail do remetente<input type="email" name="sender_email" value="{{ old('sender_email',$setting->sender_email) }}" required></label>
                <label>Host SMTP<input name="smtp_host" value="{{ old('smtp_host',$setting->smtp_host) }}" placeholder="smtp.exemplo.com"></label>
                <label>Porta SMTP<input type="number" name="smtp_port" value="{{ old('smtp_port',$setting->smtp_port ?: 587) }}"></label>
                <label>Usuário SMTP<input name="smtp_user" value="{{ old('smtp_user',$setting->smtp_user) }}"></label>
                <label>Senha SMTP<input type="password" name="smtp_pass" placeholder="Deixe em branco para manter"></label>
                <label class="check"><input type="checkbox" name="smtp_secure" value="1" @checked($setting->smtp_secure)> Usar TLS</label>
                <label>Chave Resend<input type="password" name="resend_api_key" placeholder="Deixe em branco para manter"></label>
            </div>
        </section>
        <section class="card"><h2>Pagamentos</h2>
            <div class="form-stack labeled-form">
                <p>Informe a chave PIX que receberá os pagamentos. Ela será exibida nos e-mails e mensagens de WhatsApp das cobranças.</p>
                <label>Chave PIX para recebimento<input name="pix_key" value="{{ old('pix_key',$setting->pix_key) }}" placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória"></label>
            </div>
        </section>
        <section class="card"><h2>Assuntos e modelo HTML</h2>
            <div class="form-stack labeled-form">
                <label>Assunto antes do vencimento<input name="subject_before" value="{{ old('subject_before',$setting->subject_before) }}" required></label>
                <label>Assunto no vencimento<input name="subject_due" value="{{ old('subject_due',$setting->subject_due) }}" required></label>
                <label>Assunto após o vencimento<input name="subject_after" value="{{ old('subject_after',$setting->subject_after) }}" required></label>
                <label>Modelo HTML<textarea name="template_html" rows="14" placeholder="Modelo HTML">{{ old('template_html',$setting->template_html ?: $defaultTemplate) }}</textarea></label>
                <small>Tags: {nome_cliente}, {descricao}, {valor}, {data_vencimento}, {chave_pix}, {bloco_pix}, {nome_empresa}</small>
                <button class="button">Salvar configurações</button>
            </div>
        </section>
    </form>
</x-layouts.app>
