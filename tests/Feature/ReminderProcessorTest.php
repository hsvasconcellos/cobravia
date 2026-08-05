<?php

namespace Tests\Feature;

use App\Models\Charge;
use App\Models\Client;
use App\Services\ReminderProcessor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReminderProcessorTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_marks_past_due_charges_as_overdue(): void
    {
        $client = Client::create(['name' => 'Ana', 'email' => 'ana@example.test']);
        $charge = Charge::create(['client_id' => $client->id, 'description' => 'Serviço', 'amount' => 100, 'due_date' => now()->subDay(), 'status' => 'PENDING', 'reminder_days_before' => 3, 'remind_on_due_date' => false, 'reminder_days_after' => 3]);

        $this->app->make(ReminderProcessor::class)->process();

        $this->assertSame('OVERDUE', $charge->fresh()->status);
    }
}
