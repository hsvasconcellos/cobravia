<x-layouts.app title="Cobravia | Dashboard">
    <header>
        <div><h1>Visão Geral de Cobranças</h1><p>Gerencie clientes, vencimentos e automação de lembretes.</p></div>
        <div class="actions">
            <button class="button light" type="button" data-modal-open="client-modal"><i data-lucide="user-plus" aria-hidden="true"></i>Novo cliente</button>
            <button class="button" type="button" data-modal-open="charge-modal"><i data-lucide="plus" aria-hidden="true"></i>Nova cobrança</button>
        </div>
    </header>

    <section class="stats">
        <article><span>Total a receber</span><strong data-currency-value="{{ $totalPending }}">—</strong><small>Pendentes e vencidas</small></article>
        <article><span>Total recebido</span><strong data-currency-value="{{ $totalPaid }}">—</strong><small>Cobranças liquidadas</small></article>
        <article><span>Em atraso</span><strong>{{ $overdueCount }}</strong><small>Exigem atenção</small></article>
        <article><span>Clientes ativos</span><strong>{{ $clientCount }}</strong><small>Cadastrados no Cobravia</small></article>
    </section>

    <section class="card">
        <div class="section-head"><div><h2>Todas as cobranças</h2><p>Listagem com ações rápidas.</p></div><div class="tabs">@foreach(['ALL'=>'Todas','PENDING'=>'Pendentes','OVERDUE'=>'Vencidas','PAID'=>'Pagas'] as $key=>$label)<a class="{{ $status===$key?'selected':'' }}" href="{{ route('dashboard',['status'=>$key]) }}">{{ $label }}</a>@endforeach</div></div>
        <x-charge-table :charges="$charges" />
    </section>

    <div class="modal-backdrop" id="client-modal" role="dialog" aria-modal="true" aria-labelledby="client-modal-title" hidden>
        <div class="modal-panel">
            <div class="modal-head"><div><h2 id="client-modal-title">Novo cliente</h2><p>Cadastre um cliente para receber cobranças.</p></div><button class="modal-close" type="button" data-modal-close aria-label="Fechar">×</button></div>
            <form class="modal-form client-form" method="post" action="{{ route('clients.store') }}">
                @csrf <input type="hidden" name="form" value="client">
                <div class="field field-full"><label for="client-name">Nome completo</label><input id="client-name" name="name" placeholder="Ex.: Maria Aparecida da Silva" required value="{{ old('form') === 'client' ? old('name') : '' }}">@error('name')<small class="field-error">{{ $message }}</small>@enderror</div>
                <div class="field field-full"><label for="client-email">E-mail</label><input id="client-email" name="email" type="email" placeholder="cliente@exemplo.com" required value="{{ old('form') === 'client' ? old('email') : '' }}">@error('email')<small class="field-error">{{ $message }}</small>@enderror</div>
                <div class="field"><label for="client-phone-display">Telefone / WhatsApp</label><input id="client-phone-display" name="phone_display" data-mask="phone" data-mask-target="client-phone" inputmode="numeric" maxlength="15" placeholder="(00) 00000-0000"><input id="client-phone" name="phone" type="hidden" value="{{ old('form') === 'client' ? old('phone') : '' }}"></div>
                <div class="field"><label for="client-document-display">CPF / CNPJ</label><input id="client-document-display" name="document_display" data-mask="document" data-mask-target="client-document" inputmode="numeric" maxlength="18" placeholder="CPF ou CNPJ"><input id="client-document" name="document" type="hidden" value="{{ old('form') === 'client' ? old('document') : '' }}"></div>
                <div class="field field-full"><label for="client-notes">Observações internas</label><textarea id="client-notes" name="notes" rows="4" placeholder="Informações importantes sobre este cliente">{{ old('form') === 'client' ? old('notes') : '' }}</textarea></div>
                <div class="modal-actions"><button class="button light" type="button" data-modal-close>Cancelar</button><button class="button">Salvar cliente</button></div>
            </form>
        </div>
    </div>

    <div class="modal-backdrop" id="charge-modal" role="dialog" aria-modal="true" aria-labelledby="charge-modal-title" hidden>
        <div class="modal-panel modal-wide">
            <div class="modal-head"><div><h2 id="charge-modal-title">Nova cobrança</h2><p>Registre os dados e lembretes da cobrança.</p></div><button class="modal-close" type="button" data-modal-close aria-label="Fechar">×</button></div>
            <form class="modal-form charge-form" method="post" action="{{ route('charges.store') }}">
                @csrf <input type="hidden" name="form" value="charge">
                <div class="field field-full"><label for="charge-client">Cliente</label><select id="charge-client" name="client_id" required><option value="">Selecione o cliente</option>@foreach($clients as $client)<option value="{{ $client->id }}" @selected(old('form') === 'charge' && old('client_id') === $client->id)>{{ $client->name }}</option>@endforeach</select>@error('client_id')<small class="field-error">{{ $message }}</small>@enderror</div>
                <div class="field field-full"><label for="charge-description">Descrição da cobrança</label><input id="charge-description" name="description" placeholder="Ex.: Mensalidade de agosto" required value="{{ old('form') === 'charge' ? old('description') : '' }}">@error('description')<small class="field-error">{{ $message }}</small>@enderror</div>
                <div class="field"><label for="charge-amount-display">Valor</label><input id="charge-amount-display" name="amount_display" data-currency-input data-currency-target="charge-amount" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00" required><input id="charge-amount" name="amount" type="hidden" value="{{ old('form') === 'charge' ? old('amount') : '' }}">@error('amount')<small class="field-error">{{ $message }}</small>@enderror</div>
                <div class="field"><label for="charge-due-date">Vencimento</label><input id="charge-due-date" name="due_date" type="date" required value="{{ old('form') === 'charge' ? old('due_date') : '' }}">@error('due_date')<small class="field-error">{{ $message }}</small>@enderror</div>
                <div class="field"><label for="charge-status">Status</label><select id="charge-status" name="status"><option value="PENDING">Pendente</option><option value="PAID" @selected(old('status') === 'PAID')>Pago</option><option value="CANCELED" @selected(old('status') === 'CANCELED')>Cancelado</option></select></div>
                <div class="field field-full"><label for="charge-pix">Chave PIX</label><input id="charge-pix" name="pix_key" placeholder="CPF, e-mail, telefone ou chave aleatória" value="{{ old('form') === 'charge' ? old('pix_key') : '' }}"></div>
                <div class="reminder-fields field-full"><div class="field"><label for="charge-before">Lembrar antes</label><input id="charge-before" name="reminder_days_before" type="number" min="0" value="{{ old('form') === 'charge' ? old('reminder_days_before', 3) : 3 }}"><small>dias antes</small></div><label class="check"><input name="remind_on_due_date" type="checkbox" value="1" @checked(old('form') !== 'charge' || old('remind_on_due_date'))> Enviar no vencimento</label><div class="field"><label for="charge-after">Lembrar depois</label><input id="charge-after" name="reminder_days_after" type="number" min="0" value="{{ old('form') === 'charge' ? old('reminder_days_after', 3) : 3 }}"><small>dias após</small></div></div>
                <div class="modal-actions"><button class="button light" type="button" data-modal-close>Cancelar</button><button class="button">Salvar cobrança</button></div>
            </form>
        </div>
    </div>

    <script>
        (() => {
            const open = (id) => { const modal = document.getElementById(id); modal.hidden = false; document.body.classList.add('modal-open'); modal.querySelector('input, select, textarea')?.focus(); };
            const close = (modal) => { modal.hidden = true; document.body.classList.remove('modal-open'); };
            document.querySelectorAll('[data-modal-open]').forEach((button) => button.addEventListener('click', () => open(button.dataset.modalOpen)));
            document.querySelectorAll('[data-modal-close]').forEach((button) => button.addEventListener('click', () => close(button.closest('.modal-backdrop'))));
            document.querySelectorAll('.modal-backdrop').forEach((modal) => modal.addEventListener('click', (event) => { if (event.target === modal) close(modal); }));
            document.addEventListener('keydown', (event) => { if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(close); });
            @if($errors->any() && old('form') === 'client') open('client-modal'); @endif
            @if($errors->any() && old('form') === 'charge') open('charge-modal'); @endif
        })();
    </script>
</x-layouts.app>
