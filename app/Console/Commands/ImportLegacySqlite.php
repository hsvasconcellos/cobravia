<?php

namespace App\Console\Commands;

use App\Models\Charge;
use App\Models\Client;
use App\Models\EmailSetting;
use App\Models\NotificationLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use PDO;

class ImportLegacySqlite extends Command
{
    protected $signature = 'cobravia:import-legacy {path=legacy-nextjs/dev.db : Caminho para o banco SQLite legado}';
    protected $description = 'Importa clientes, cobranças, configurações e logs do Cobravia Next.js';

    public function handle(): int
    {
        $path = base_path($this->argument('path'));
        if (! is_file($path)) { $this->error("Banco SQLite não encontrado: {$path}"); return self::FAILURE; }
        $source = new PDO('sqlite:'.$path);
        DB::transaction(function () use ($source) {
            foreach ($source->query('SELECT * FROM "Client"') as $row) Client::withoutEvents(fn () => Client::updateOrCreate(['id' => $row['id']], ['name' => $row['name'], 'email' => $row['email'], 'phone' => $row['phone'], 'document' => $row['document'], 'notes' => $row['notes'], 'created_at' => $row['createdAt'], 'updated_at' => $row['updatedAt']]));
            foreach ($source->query('SELECT * FROM "Charge"') as $row) Charge::withoutEvents(fn () => Charge::updateOrCreate(['id' => $row['id']], ['client_id' => $row['clientId'], 'description' => $row['description'], 'amount' => $row['amount'], 'due_date' => $row['dueDate'], 'pix_key' => $row['pixKey'], 'status' => $row['status'], 'reminder_days_before' => $row['reminderDaysBefore'], 'remind_on_due_date' => (bool) $row['remindOnDueDate'], 'reminder_days_after' => $row['reminderDaysAfter'], 'paid_at' => $row['paidAt'], 'created_at' => $row['createdAt'], 'updated_at' => $row['updatedAt']]));
            foreach ($source->query('SELECT * FROM "EmailSetting"') as $row) EmailSetting::updateOrCreate(['id' => $row['id']], ['provider' => $row['provider'], 'sender_name' => $row['senderName'], 'sender_email' => $row['senderEmail'], 'smtp_host' => $row['smtpHost'], 'smtp_port' => $row['smtpPort'], 'smtp_user' => $row['smtpUser'], 'smtp_pass' => $row['smtpPass'], 'smtp_secure' => (bool) $row['smtpSecure'], 'resend_api_key' => $row['resendApiKey'], 'subject_before' => $row['subjectBefore'], 'subject_due' => $row['subjectDue'], 'subject_after' => $row['subjectAfter'], 'template_html' => $row['templateHtml'], 'updated_at' => $row['updatedAt']]);
            foreach ($source->query('SELECT * FROM "NotificationLog"') as $row) NotificationLog::withoutEvents(fn () => NotificationLog::updateOrCreate(['id' => $row['id']], ['charge_id' => $row['chargeId'], 'recipient_email' => $row['recipientEmail'], 'recipient_name' => $row['recipientName'], 'subject' => $row['subject'], 'trigger_type' => $row['triggerType'], 'status' => $row['status'], 'error_message' => $row['errorMessage'], 'sent_at' => $row['sentAt']]));
        });
        $this->info('Importação concluída. As credenciais importadas foram cifradas pela aplicação Laravel.');
        return self::SUCCESS;
    }
}
