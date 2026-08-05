<?php

namespace App\Services;

use App\Models\Charge;
use Carbon\CarbonImmutable;

class ReminderProcessor
{
    public function __construct(private NotificationMailer $mailer) {}

    public function process(): array
    {
        $today = CarbonImmutable::now(config('app.timezone'))->startOfDay();
        $processed = $sent = 0;
        Charge::query()->whereIn('status', ['PENDING', 'OVERDUE'])->with('client')->chunkById(100, function ($charges) use ($today, &$processed, &$sent) {
            foreach ($charges as $charge) {
                if (! $charge->client?->email) continue;
                $processed++;
                $difference = $today->diffInDays($charge->due_date->startOfDay(), false);
                if ($difference < 0 && $charge->status === 'PENDING') $charge->update(['status' => 'OVERDUE']);
                $trigger = match (true) {
                    $difference === $charge->reminder_days_before => 'BEFORE_DUE',
                    $difference === 0 && $charge->remind_on_due_date => 'ON_DUE',
                    $difference === -$charge->reminder_days_after => 'AFTER_DUE',
                    default => null,
                };
                if (! $trigger || $charge->logs()->where('trigger_type', $trigger)->where('status', 'SENT')->whereDate('sent_at', $today)->exists()) continue;
                if ($this->mailer->send($charge, $trigger)['success']) $sent++;
            }
        }, 'id');
        return compact('processed', 'sent');
    }
}
