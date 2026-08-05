<?php

namespace App\Console\Commands;

use App\Services\ReminderProcessor;
use Illuminate\Console\Command;

class ProcessReminders extends Command
{
    protected $signature = 'cobravia:process-reminders';
    protected $description = 'Atualiza cobranças vencidas e envia os lembretes programados';
    public function handle(ReminderProcessor $processor): int { $result = $processor->process(); $this->info("{$result['processed']} cobranças analisadas; {$result['sent']} e-mails enviados."); return self::SUCCESS; }
}
