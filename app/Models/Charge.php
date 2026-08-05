<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Charge extends Model
{
    use HasUlids;
    public const STATUSES = ['PENDING', 'PAID', 'OVERDUE', 'CANCELED'];
    protected $fillable = ['id', 'client_id', 'description', 'amount', 'due_date', 'pix_key', 'status', 'reminder_days_before', 'remind_on_due_date', 'reminder_days_after', 'paid_at', 'created_at', 'updated_at'];
    protected function casts(): array { return ['amount' => 'decimal:2', 'due_date' => 'date', 'paid_at' => 'datetime', 'remind_on_due_date' => 'boolean']; }
    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function logs(): HasMany { return $this->hasMany(NotificationLog::class); }
}
