<x-layouts.app title="Cobravia | Clientes">
    @php($editingClient = old('form') === 'client-edit' ? $clients->firstWhere('id', (int) old('editing_client_id')) : null)
    <div class="clients-page {{ $clients->isEmpty() ? 'is-empty' : '' }}">
    <header>
        <div><h1>Gestão de Clientes</h1><p>Cadastre clientes para associar cobranças e e-mails.</p></div>
    </header>

    <section class="card" id="novo">
        <h2>Novo cliente</h2>
        <form class="form-grid labeled-form client-create-form" method="post" action="{{ route('clients.store') }}">
            @csrf
            <label>Nome<input name="name" placeholder="Nome completo" required value="{{ old('name') }}"></label>
            <label>E-mail<input name="email" type="email" placeholder="cliente@exemplo.com" required value="{{ old('email') }}"></label>
            <label>Telefone / WhatsApp<input id="client-page-phone-display" name="phone_display" data-mask="phone" data-mask-target="client-page-phone" inputmode="numeric" maxlength="15" placeholder="(00) 00000-0000"><input id="client-page-phone" name="phone" type="hidden" value="{{ old('phone') }}"></label>
            <label>CPF ou CNPJ<input id="client-page-document-display" name="document_display" data-mask="document" data-mask-target="client-page-document" inputmode="numeric" maxlength="18" placeholder="Somente números"><input id="client-page-document" name="document" type="hidden" value="{{ old('document') }}"></label>
            <label class="client-notes">Observações internas<textarea name="notes" placeholder="Informações importantes sobre este cliente"></textarea></label>
            <button class="button">Salvar cliente</button>
        </form>
    </section>

    <section class="card client-list-card {{ $clients->isEmpty() && !$search ? 'is-empty' : '' }}">
        <div class="section-head clients-list-head">
            <h2>Clientes cadastrados</h2>
            @if(!$clients->isEmpty() || $search)
                <form class="search-form" action="{{ route('clients.index') }}" data-dynamic-search data-search-fragment="client-list">
                    <label class="sr-only" for="client-search">Buscar cliente</label>
                    <input id="client-search" name="search" value="{{ $search }}" placeholder="Buscar por nome ou e-mail">
                    <button class="button light">Buscar</button>
                    <a class="button text-button" href="{{ route('clients.index') }}" data-search-clear @unless($search) hidden @endunless>Limpar</a>
                </form>
            @endif
        </div>

        <x-client-list :clients="$clients" :search="$search" />
    </section>
</div>
    <x-client-modal id="client-edit-modal" mode="edit" :client="$editingClient" />
    @if($errors->any() && $editingClient)<button type="button" hidden data-client-edit data-client-edit-on-load data-client-id="{{ $editingClient->id }}" data-client-update-url="{{ route('clients.update', $editingClient) }}" data-client-name="{{ $editingClient->name }}"></button>@endif
</x-layouts.app>
