<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientContactPersistenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_persists_only_digits_for_phone_and_document(): void
    {
        $this->post(route('clients.store'), [
            'name' => 'Maria da Silva',
            'email' => 'maria@example.test',
            'phone' => '(11) 98765-4321',
            'document' => '12.345.678/0001-90',
        ])->assertRedirect();

        $this->assertDatabaseHas('clients', [
            'name' => 'Maria da Silva',
            'phone' => '11987654321',
            'document' => '12345678000190',
        ]);
    }
}
