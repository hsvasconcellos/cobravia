@props(['charges', 'search' => '', 'senderName' => 'Cobravia', 'pixKey' => null])

@php
    $escapeWhatsAppText = static fn ($value) => str_replace(['*', '_', '~', '`'], ['\\*', '\\_', '\\~', '\\`'], (string) $value);
    $whatsAppMessage = static function ($charge) use ($senderName, $escapeWhatsAppText) {
        $lines = [
            "Olá, *{$escapeWhatsAppText($charge->client->name)}*!",
            '',
            '*LEMBRETE DE COBRANÇA*',
            '',
            '*Cobrança:* '.$escapeWhatsAppText($charge->description),
            '*Valor:* R$ '.number_format($charge->amount, 2, ',', '.'),
            '*Vencimento:* '.$charge->due_date->format('d/m/Y'),
        ];

        if ($pixKey) {
            $lines[] = '';
            $lines[] = '*PIX para pagamento:*';
            $lines[] = $escapeWhatsAppText($pixKey);
        }

        $lines = [...$lines, '', 'Se você já realizou o pagamento, desconsidere esta mensagem.', '', 'Atenciosamente,', "*{$escapeWhatsAppText($senderName)}*"];

        return implode("\n", $lines);
    };
@endphp

<div data-search-results aria-live="polite">
@if($charges->isEmpty())
    <div class="empty-state">
        <span aria-hidden="true"><i data-lucide="receipt-text"></i></span>
        <h3>{{ $search ? 'Nenhuma cobrança encontrada' : 'Nenhuma cobrança cadastrada' }}</h3>
        <p>{{ $search ? 'Tente outro cliente ou descrição, ou limpe a busca.' : 'Crie uma cobrança para acompanhar os próximos recebimentos.' }}</p>
        <a class="button" href="{{ $search ? route('charges.index') : '#novo' }}" @unless($search) data-focus-charge-create @endunless>{{ $search ? 'Limpar busca' : 'Nova cobrança' }}</a>
    </div>
@else
    <div class="table-wrap">
        <table>
            <thead><tr><th>Cliente</th><th>Descrição</th><th>Valor</th><th>Vencimento</th><th>Status</th><th><span class="sr-only">Ações</span></th></tr></thead>
            <tbody>
                @foreach($charges as $charge)
                    @php($status = ['PENDING' => ['clock-3', 'Pendente'], 'PAID' => ['circle-check', 'Pago'], 'OVERDUE' => ['circle-alert', 'Vencido'], 'CANCELED' => ['ban', 'Cancelado']][$charge->status])
                    @php($whatsAppUrl = 'https://wa.me/'.preg_replace('/\D/', '', $charge->client->phone).'?text='.rawurlencode($whatsAppMessage($charge)))
                    <tr>
                        <td><b>{{ $charge->client->name }}</b><small>{{ $charge->client->email }}</small></td>
                        <td>{{ $charge->description }} @if($pixKey)<small>PIX: {{ $pixKey }}</small>@endif</td>
                        <td><b data-currency-value="{{ $charge->amount }}">—</b></td>
                        <td>{{ $charge->due_date->format('d/m/Y') }}</td>
                        <td><span class="badge {{ strtolower($charge->status) }}"><i data-lucide="{{ $status[0] }}" aria-hidden="true"></i>{{ $status[1] }}</span></td>
                        <td class="row-actions">
                            <div class="desktop-actions">
                                <form method="post" action="{{ route('charges.toggle',$charge) }}">@csrf<button aria-label="{{ $charge->status === 'PAID' ? 'Reabrir cobrança' : 'Marcar cobrança como paga' }}" title="{{ $charge->status === 'PAID' ? 'Reabrir cobrança' : 'Marcar como paga' }}">{{ $charge->status === 'PAID' ? '↺' : '✓' }}</button></form>
                                @if($charge->client->phone)<a aria-label="Enviar mensagem pelo WhatsApp" title="Enviar pelo WhatsApp" target="_blank" href="{{ $whatsAppUrl }}"><svg class="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a9.8 9.8 0 0 0-8.34 14.96L2.5 21.5l4.67-1.53A9.82 9.82 0 1 0 12 2Zm0 17.83a8.03 8.03 0 0 1-4.1-1.13l-.29-.17-2.77.91.9-2.7-.19-.3A8.03 8.03 0 1 1 12 19.83Zm4.4-5.96c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06a6.58 6.58 0 0 1-1.93-1.19 7.24 7.24 0 0 1-1.34-1.67c-.14-.24 0-.37.1-.49.1-.1.24-.27.35-.4.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.65.58.25 1.02.4 1.37.5.58.18 1.1.16 1.52.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z"/></svg></a>@endif
                                <form method="post" action="{{ route('charges.send',$charge) }}">@csrf<button aria-label="Enviar cobrança por e-mail" title="Enviar por e-mail"><i data-lucide="mail" aria-hidden="true"></i></button></form>
                                <form method="post" action="{{ route('charges.destroy',$charge) }}" data-confirm-title="Excluir cobrança?" data-confirm-message="Esta ação removerá a cobrança de {{ $charge->client->name }} e não poderá ser desfeita." data-confirm-action="Excluir cobrança">@csrf @method('delete')<button class="danger" aria-label="Excluir cobrança" title="Excluir cobrança"><i data-lucide="trash-2" aria-hidden="true"></i></button></form>
                            </div>
                            <details class="action-menu"><summary>Mais ações</summary><div>
                                <form method="post" action="{{ route('charges.toggle',$charge) }}">@csrf<button>{{ $charge->status === 'PAID' ? 'Reabrir cobrança' : 'Marcar como paga' }}</button></form>
                                @if($charge->client->phone)<a target="_blank" href="{{ $whatsAppUrl }}">Enviar WhatsApp</a>@endif
                                <form method="post" action="{{ route('charges.send',$charge) }}">@csrf<button>Enviar e-mail</button></form>
                                <form method="post" action="{{ route('charges.destroy',$charge) }}" data-confirm-title="Excluir cobrança?" data-confirm-message="Esta ação removerá a cobrança de {{ $charge->client->name }} e não poderá ser desfeita." data-confirm-action="Excluir cobrança">@csrf @method('delete')<button class="danger">Excluir cobrança</button></form>
                            </div></details>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
@endif
</div>
