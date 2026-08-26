<x-layouts.app title="Cobravia | Clientes">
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

    <section class="card">
        <div class="section-head">
            <h2>Clientes cadastrados</h2>
            <form class="search-form">
                <label class="sr-only" for="client-search">Buscar cliente</label>
                <input id="client-search" name="search" value="{{ $search }}" placeholder="Buscar por nome ou e-mail">
                <button class="button light">Buscar</button>
                @if($search)<a class="button text-button" href="{{ route('clients.index') }}">Limpar</a>@endif
            </form>
        </div>

        <div class="client-grid">
            @forelse($clients as $client)
                <article class="client">
                    <b>{{ $client->name }}</b><span>{{ $client->charges_count }} cobranças</span>
                    <p>{{ $client->email }}@if($client->phone)<br><i data-mask-value="{{ $client->phone }}" data-mask-type="phone">—</i>@endif @if($client->document)<br><i data-mask-value="{{ $client->document }}" data-mask-type="document">—</i>@endif</p>
                    <details><summary>Editar cliente</summary>
                        <form class="form-grid labeled-form" method="post" action="{{ route('clients.update',$client) }}">
                            @csrf @method('put')
                            <label>Nome<input name="name" value="{{ $client->name }}" required></label>
                            <label>E-mail<input name="email" type="email" value="{{ $client->email }}" required></label>
                            <label>Telefone / WhatsApp<input id="client-{{ $client->id }}-phone-display" name="phone_display" data-mask="phone" data-mask-target="client-{{ $client->id }}-phone" inputmode="numeric" maxlength="15" placeholder="(00) 00000-0000"><input id="client-{{ $client->id }}-phone" name="phone" type="hidden" value="{{ $client->phone }}"></label>
                            <label>CPF ou CNPJ<input id="client-{{ $client->id }}-document-display" name="document_display" data-mask="document" data-mask-target="client-{{ $client->id }}-document" inputmode="numeric" maxlength="18" placeholder="Somente números"><input id="client-{{ $client->id }}-document" name="document" type="hidden" value="{{ $client->document }}"></label>
                            <label class="field-full">Observações internas<textarea name="notes">{{ $client->notes }}</textarea></label>
                            <button class="button">Atualizar cliente</button>
                        </form>
                    </details>
                    <form method="post" action="{{ route('clients.destroy',$client) }}" onsubmit="return confirm('Excluir cliente e suas cobranças?')">@csrf @method('delete')<button class="link danger">Excluir cliente</button></form>
                </article>
            @empty
                <div class="empty-state"><span aria-hidden="true"><i data-lucide="users-round"></i></span><h3>{{ $search ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado' }}</h3><p>{{ $search ? 'Tente outro nome ou e-mail, ou limpe a busca.' : 'Cadastre seu primeiro cliente para começar a criar cobranças.' }}</p><a class="button" href="{{ $search ? route('clients.index') : '#novo' }}">{{ $search ? 'Limpar busca' : 'Cadastrar cliente' }}</a></div>
            @endforelse
        </div>
    </section>
</div>
</x-layouts.app>
