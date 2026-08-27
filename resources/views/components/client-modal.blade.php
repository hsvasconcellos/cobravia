@props(['id', 'mode' => 'create', 'client' => null])

@php
    $editing = $mode === 'edit';
    $formName = $editing ? 'client-edit' : 'client';
    $prefix = $editing ? 'edit-client' : 'client';
    $hasOldInput = old('form') === $formName;
    $value = fn (string $field) => $hasOldInput ? old($field) : ($client?->{$field} ?? '');
@endphp

<div class="modal-backdrop" id="{{ $id }}" role="dialog" aria-modal="true" aria-labelledby="{{ $id }}-title" @if($editing && $hasOldInput) data-preserve-old="true" @endif hidden>
    <div class="modal-panel">
        <div class="modal-head"><div><h2 id="{{ $id }}-title">{{ $editing ? 'Editar cliente' : 'Novo cliente' }}</h2><p data-client-modal-description>{{ $editing ? 'Atualize os dados cadastrais do cliente.' : 'Cadastre um cliente para receber cobranças.' }}</p></div><button class="modal-close" type="button" data-modal-close aria-label="Fechar">×</button></div>
        <form class="modal-form client-form" method="post" action="{{ $editing && $client ? route('clients.update', $client) : route('clients.store') }}">
            @csrf
            @if($editing) @method('put') <input type="hidden" name="editing_client_id" value="{{ $client?->id }}"> @endif
            <input type="hidden" name="form" value="{{ $formName }}">
            <div class="field field-full"><label for="{{ $prefix }}-name">Nome completo</label><input id="{{ $prefix }}-name" name="name" placeholder="Ex.: Maria Aparecida da Silva" required value="{{ $value('name') }}">@if($hasOldInput) @error('name')<small class="field-error">{{ $message }}</small>@enderror @endif</div>
            <div class="field field-full"><label for="{{ $prefix }}-email">E-mail</label><input id="{{ $prefix }}-email" name="email" type="email" placeholder="cliente@exemplo.com" required value="{{ $value('email') }}">@if($hasOldInput) @error('email')<small class="field-error">{{ $message }}</small>@enderror @endif</div>
            <div class="field"><label for="{{ $prefix }}-phone-display">Telefone / WhatsApp</label><input id="{{ $prefix }}-phone-display" name="phone_display" data-mask="phone" data-mask-target="{{ $prefix }}-phone" inputmode="numeric" maxlength="15" placeholder="(00) 00000-0000"><input id="{{ $prefix }}-phone" name="phone" type="hidden" value="{{ $value('phone') }}"></div>
            <div class="field"><label for="{{ $prefix }}-document-display">CPF / CNPJ</label><input id="{{ $prefix }}-document-display" name="document_display" data-mask="document" data-mask-target="{{ $prefix }}-document" inputmode="numeric" maxlength="18" placeholder="CPF ou CNPJ"><input id="{{ $prefix }}-document" name="document" type="hidden" value="{{ $value('document') }}"></div>
            <div class="field field-full"><label for="{{ $prefix }}-notes">Observações internas</label><textarea id="{{ $prefix }}-notes" name="notes" rows="4" placeholder="Informações importantes sobre este cliente">{{ $value('notes') }}</textarea>@if($hasOldInput) @error('notes')<small class="field-error">{{ $message }}</small>@enderror @endif</div>
            <div class="modal-actions"><button class="button light" type="button" data-modal-close>Cancelar</button><button class="button">{{ $editing ? 'Salvar alterações' : 'Salvar cliente' }}</button></div>
        </form>
    </div>
</div>
