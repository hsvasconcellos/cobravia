@props(['clients', 'search' => ''])

<div class="client-grid" data-search-results aria-live="polite">
    @forelse($clients as $client)
        <article class="client">
            <b>{{ $client->name }}</b><span>{{ $client->charges_count }} cobranças</span>
            <p>{{ $client->email }}@if($client->phone)<br><i data-mask-value="{{ $client->phone }}" data-mask-type="phone">—</i>@endif @if($client->document)<br><i data-mask-value="{{ $client->document }}" data-mask-type="document">—</i>@endif</p>
            <button class="button light client-edit-button" type="button" data-client-edit data-client-id="{{ $client->id }}" data-client-update-url="{{ route('clients.update', $client) }}" data-client-name="{{ $client->name }}" data-client-email="{{ $client->email }}" data-client-phone="{{ $client->phone }}" data-client-document="{{ $client->document }}" data-client-notes="{{ $client->notes }}"><i data-lucide="pencil" aria-hidden="true"></i>Editar cliente</button>
            <form method="post" action="{{ route('clients.destroy',$client) }}" data-confirm-title="Excluir cliente?" data-confirm-message="As cobranças associadas a {{ $client->name }} também serão removidas. Esta ação não poderá ser desfeita." data-confirm-action="Excluir cliente">@csrf @method('delete')<button class="link danger">Excluir cliente</button></form>
        </article>
    @empty
        <div class="empty-state"><span aria-hidden="true"><i data-lucide="users-round"></i></span><h3>{{ $search ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado' }}</h3><p>{{ $search ? 'Tente outro nome ou e-mail, ou limpe a busca.' : 'Cadastre seu primeiro cliente para começar a criar cobranças.' }}</p><a class="button" href="{{ $search ? route('clients.index') : '#novo' }}" @unless($search) data-focus-client-create @endunless>{{ $search ? 'Limpar busca' : 'Cadastrar cliente' }}</a></div>
    @endforelse
</div>
