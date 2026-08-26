<x-layouts.app title="Cobravia | Cobranças">
    <header>
        <div><h1>Gestão de Cobranças</h1><p>Cadastre e acompanhe cada prazo de pagamento.</p></div>
    </header>

    <section class="card" id="novo">
        <h2>Nova cobrança</h2>
        <form class="form-grid labeled-form" method="post" action="{{ route('charges.store') }}">
            @csrf
            <label>Cliente<select name="client_id" required><option value="">Selecione o cliente</option>@foreach($clients as $client)<option value="{{ $client->id }}">{{ $client->name }}</option>@endforeach</select></label>
            <label>Descrição<input name="description" placeholder="Ex.: Mensalidade de agosto" required></label>
            <label>Valor<input id="charge-page-amount-display" name="amount_display" data-currency-input data-currency-target="charge-page-amount" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00" required><input id="charge-page-amount" name="amount" type="hidden" value="{{ old('amount') }}">@error('amount')<small class="field-error">{{ $message }}</small>@enderror</label>
            <label>Vencimento<input name="due_date" type="date" required></label>
            <label>Chave PIX<input name="pix_key" placeholder="CPF, e-mail ou chave aleatória"></label>
            <label>Status<select name="status"><option value="PENDING">Pendente</option><option value="PAID">Pago</option><option value="CANCELED">Cancelado</option></select></label>
            <div class="reminder-fields field-full">
                <label>Dias antes<input name="reminder_days_before" type="number" min="0" value="3"><small>dias antes</small></label>
                <label class="check"><input name="remind_on_due_date" type="checkbox" value="1" checked> Lembrar no vencimento</label>
                <label>Dias depois<input name="reminder_days_after" type="number" min="0" value="3"><small>dias após</small></label>
            </div>
            <button class="button">Salvar cobrança</button>
        </form>
    </section>

    <section class="card">
        <div class="section-head">
            <h2>Cobranças</h2>
            <form class="search-form">
                <label class="sr-only" for="charge-search">Buscar cobrança</label>
                <input id="charge-search" name="search" value="{{ $search }}" placeholder="Descrição ou cliente">
                <button class="button light">Buscar</button>
                @if($search)<a class="button text-button" href="{{ route('charges.index') }}">Limpar</a>@endif
            </form>
        </div>
        <x-charge-table :charges="$charges" :search="$search" />
    </section>
</x-layouts.app>
