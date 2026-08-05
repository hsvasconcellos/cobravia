<?php

namespace Tests\Feature;

use App\Models\Client;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChargeAmountPersistenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_persists_the_raw_decimal_amount_submitted_by_the_currency_mask(): void
    {
        $client = Client::create(['name' => 'Maria Silva', 'email' => 'maria@example.test']);

        $this->post(route('charges.store'), [
            'client_id' => $client->id,
            'description' => 'Mensalidade',
            'amount' => '1234.56',
            'due_date' => now()->addWeek()->toDateString(),
            'status' => 'PENDING',
            'reminder_days_before' => 3,
            'remind_on_due_date' => '1',
            'reminder_days_after' => 3,
        ])->assertRedirect();

        $this->assertDatabaseHas('charges', [
            'client_id' => $client->id,
            'description' => 'Mensalidade',
            'amount' => '1234.56',
        ]);
    }
}
