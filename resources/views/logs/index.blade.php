<x-layouts.app title="Cobravia | Logs">
    <header><div><h1>Histórico de Envios</h1><p>Últimas 100 tentativas de e-mail.</p></div><a class="button light" href="{{ route('logs.index') }}">↻ Atualizar</a></header>
    <section class="card">
        @if($logs->isEmpty())
            <div class="empty-state"><span aria-hidden="true">✉</span><h3>Nenhum envio registrado</h3><p>Os registros aparecerão aqui quando um lembrete for enviado.</p></div>
        @else
            <div class="table-wrap"><table><thead><tr><th>Data/hora</th><th>Destinatário</th><th>Assunto</th><th>Gatilho</th><th>Status</th></tr></thead><tbody>@foreach($logs as $log)<tr><td>{{ $log->sent_at->timezone('America/Sao_Paulo')->format('d/m/Y H:i') }}</td><td><b>{{ $log->recipient_name }}</b><small>{{ $log->recipient_email }}</small></td><td>{{ $log->subject }}</td><td>{{ ['BEFORE_DUE'=>'Pré-vencimento','ON_DUE'=>'No vencimento','AFTER_DUE'=>'Pós-vencimento','MANUAL'=>'Manual'][$log->trigger_type] ?? $log->trigger_type }}</td><td><span title="{{ $log->error_message }}" class="badge {{ strtolower($log->status) }}"><span aria-hidden="true">{{ $log->status === 'SENT' ? '✓' : '!' }}</span> {{ $log->status === 'SENT' ? 'Enviado' : 'Falhou' }}</span></td></tr>@endforeach</tbody></table></div>
        @endif
    </section>
</x-layouts.app>
