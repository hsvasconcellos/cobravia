<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailSetting extends Model
{
    public $incrementing = false;
    public $timestamps = false;
    protected $fillable = ['id', 'provider', 'sender_name', 'sender_email', 'pix_key', 'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass', 'smtp_secure', 'resend_api_key', 'subject_before', 'subject_due', 'subject_after', 'template_html', 'updated_at'];
    protected function casts(): array { return ['smtp_pass' => 'encrypted', 'resend_api_key' => 'encrypted', 'smtp_secure' => 'boolean']; }
    public static function defaults(): array { return ['id' => 'default', 'provider' => 'smtp', 'sender_name' => 'Cobravia', 'sender_email' => 'cobrancas@cobravia.com', 'smtp_port' => 587, 'smtp_secure' => false, 'subject_before' => 'Lembrete: Sua cobrança vence em breve - {descricao}', 'subject_due' => 'Aviso: Sua cobrança vence HOJE - {descricao}', 'subject_after' => 'Cobrança em atraso: {descricao}']; }
}
