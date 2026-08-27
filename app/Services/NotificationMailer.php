<?php

namespace App\Services;

use App\Models\Charge;
use App\Models\EmailSetting;
use App\Models\NotificationLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Throwable;

class NotificationMailer
{
    public function __construct(private TemplateCompiler $templates) {}

    public function send(Charge $charge, string $trigger): array
    {
        $charge->loadMissing('client');
        $settings = EmailSetting::firstOrCreate(['id' => 'default'], EmailSetting::defaults());
        $subjectTemplate = match ($trigger) {
            'BEFORE_DUE' => $settings->subject_before,
            'AFTER_DUE' => $settings->subject_after,
            'MANUAL' => 'Lembrete de Cobrança: {descricao}',
            default => $settings->subject_due,
        };
        $pix = $settings->pix_key ? '<div style="margin-top:20px;padding:14px;border:1px dashed #0d9488;border-radius:8px"><strong>Chave PIX para pagamento:</strong><br><code>'.e($settings->pix_key).'</code></div>' : '';
        $values = ['nome_cliente' => $charge->client->name, 'descricao' => $charge->description, 'valor' => $this->templates->currency($charge->amount), 'data_vencimento' => $this->templates->date($charge->due_date), 'chave_pix' => $settings->pix_key ?? '', 'bloco_pix' => $pix, 'nome_empresa' => $settings->sender_name];
        $subject = $this->templates->compile($subjectTemplate, $values);
        $html = $this->templates->compile($settings->template_html ?: TemplateCompiler::DEFAULT_TEMPLATE, $values);

        try {
            if ($settings->provider === 'resend') {
                throw_unless($settings->resend_api_key, new \RuntimeException('A chave da API Resend não foi configurada.'));
                Http::withToken($settings->resend_api_key)->post('https://api.resend.com/emails', ['from' => "{$settings->sender_name} <{$settings->sender_email}>", 'to' => [$charge->client->email], 'subject' => $subject, 'html' => $html])->throw();
            } else {
                throw_unless($settings->smtp_host && $settings->smtp_user, new \RuntimeException('Configure o host e o usuário SMTP antes de enviar.'));
                config(['mail.mailers.cobravia' => ['transport' => 'smtp', 'host' => $settings->smtp_host, 'port' => $settings->smtp_port ?: 587, 'encryption' => $settings->smtp_secure ? 'tls' : null, 'username' => $settings->smtp_user, 'password' => $settings->smtp_pass, 'timeout' => 20]]);
                Mail::mailer('cobravia')->html($html, function ($message) use ($charge, $settings, $subject) { $message->to($charge->client->email, $charge->client->name)->from($settings->sender_email, $settings->sender_name)->subject($subject); });
            }
            NotificationLog::create(['charge_id' => $charge->id, 'recipient_email' => $charge->client->email, 'recipient_name' => $charge->client->name, 'subject' => $subject, 'trigger_type' => $trigger, 'status' => 'SENT', 'sent_at' => now()]);
            return ['success' => true];
        } catch (Throwable $exception) {
            NotificationLog::create(['charge_id' => $charge->id, 'recipient_email' => $charge->client->email, 'recipient_name' => $charge->client->name, 'subject' => $subject, 'trigger_type' => $trigger, 'status' => 'FAILED', 'error_message' => $exception->getMessage(), 'sent_at' => now()]);
            return ['success' => false, 'error' => $exception->getMessage()];
        }
    }
}
