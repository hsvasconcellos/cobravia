<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationLog extends Model
{
    use HasUlids;
    public $timestamps = false;
    protected $fillable = ['id', 'charge_id', 'recipient_email', 'recipient_name', 'subject', 'trigger_type', 'status', 'error_message', 'sent_at'];
    protected function casts(): array { return ['sent_at' => 'datetime']; }
    public function charge(): BelongsTo { return $this->belongsTo(Charge::class); }
}
