@props(['charges', 'search' => ''])

@if($charges->isEmpty())
    <div class="empty-state">
        <span aria-hidden="true"><i data-lucide="receipt-text"></i></span>
        <h3>{{ $search ? 'Nenhuma cobrança encontrada' : 'Nenhuma cobrança cadastrada' }}</h3>
        <p>{{ $search ? 'Tente outro cliente ou descrição, ou limpe a busca.' : 'Crie uma cobrança para acompanhar os próximos recebimentos.' }}</p>
        <a class="button" href="{{ $search ? route('charges.index') : '#novo' }}">{{ $search ? 'Limpar busca' : 'Nova cobrança' }}</a>
    </div>
@else
    <div class="table-wrap">
        <table>
            <thead><tr><th>Cliente</th><th>Descrição</th><th>Valor</th><th>Vencimento</th><th>Status</th><th><span class="sr-only">Ações</span></th></tr></thead>
            <tbody>
                @foreach($charges as $charge)
                    @php($status = ['PENDING' => ['clock-3', 'Pendente'], 'PAID' => ['circle-check', 'Pago'], 'OVERDUE' => ['circle-alert', 'Vencido'], 'CANCELED' => ['ban', 'Cancelado']][$charge->status])
                    <tr>
                        <td><b>{{ $charge->client->name }}</b><small>{{ $charge->client->email }}</small></td>
                        <td>{{ $charge->description }} @if($charge->pix_key)<small>PIX: {{ $charge->pix_key }}</small>@endif</td>
                        <td><b data-currency-value="{{ $charge->amount }}">—</b></td>
                        <td>{{ $charge->due_date->format('d/m/Y') }}</td>
                        <td><span class="badge {{ strtolower($charge->status) }}"><i data-lucide="{{ $status[0] }}" aria-hidden="true"></i>{{ $status[1] }}</span></td>
                        <td class="row-actions">
                            <div class="desktop-actions">
                                <form method="post" action="{{ route('charges.toggle',$charge) }}">@csrf<button aria-label="{{ $charge->status === 'PAID' ? 'Reabrir cobrança' : 'Marcar cobrança como paga' }}" title="{{ $charge->status === 'PAID' ? 'Reabrir cobrança' : 'Marcar como paga' }}">{{ $charge->status === 'PAID' ? '↺' : '✓' }}</button></form>
                                @if($charge->client->phone)<a aria-label="Enviar mensagem pelo WhatsApp" title="Enviar pelo WhatsApp" target="_blank" href="https://wa.me/{{ preg_replace('/\D/','',$charge->client->phone) }}?text={{ urlencode("Olá {$charge->client->name}, lembramos da cobrança {$charge->description}, no valor de R$ ".number_format($charge->amount,2,',','.').". Vencimento: ".$charge->due_date->format('d/m/Y').($charge->pix_key ? ". PIX: {$charge->pix_key}" : '')) }}">◉</a>@endif
                                <form method="post" action="{{ route('charges.send',$charge) }}">@csrf<button aria-label="Enviar cobrança por e-mail" title="Enviar por e-mail"><i data-lucide="mail" aria-hidden="true"></i></button></form>
                                <form method="post" action="{{ route('charges.destroy',$charge) }}" onsubmit="return confirm('Remover esta cobrança?')">@csrf @method('delete')<button class="danger" aria-label="Excluir cobrança" title="Excluir cobrança"><i data-lucide="trash-2" aria-hidden="true"></i></button></form>
                            </div>
                            <details class="action-menu"><summary>Mais ações</summary><div>
                                <form method="post" action="{{ route('charges.toggle',$charge) }}">@csrf<button>{{ $charge->status === 'PAID' ? 'Reabrir cobrança' : 'Marcar como paga' }}</button></form>
                                @if($charge->client->phone)<a target="_blank" href="https://wa.me/{{ preg_replace('/\D/','',$charge->client->phone) }}?text={{ urlencode("Olá {$charge->client->name}, lembramos da cobrança {$charge->description}, no valor de R$ ".number_format($charge->amount,2,',','.').". Vencimento: ".$charge->due_date->format('d/m/Y').($charge->pix_key ? ". PIX: {$charge->pix_key}" : '')) }}">Enviar WhatsApp</a>@endif
                                <form method="post" action="{{ route('charges.send',$charge) }}">@csrf<button>Enviar e-mail</button></form>
                                <form method="post" action="{{ route('charges.destroy',$charge) }}" onsubmit="return confirm('Remover esta cobrança?')">@csrf @method('delete')<button class="danger">Excluir cobrança</button></form>
                            </div></details>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
@endif
