<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A basic test example.
     */
    public function test_the_dashboard_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertSee('data-modal-open="client-modal"', false)
            ->assertSee('data-modal-open="charge-modal"', false)
            ->assertSee('action="http://localhost/clientes"', false)
            ->assertSee('action="http://localhost/cobrancas"', false)
            ->assertSee('data-mask="phone"', false)
            ->assertSee('data-mask="document"', false)
            ->assertSee('data-mask-target="client-phone"', false)
            ->assertSee("value.replace(/\\D/g, '')", false)
            ->assertSee('data-currency-input', false)
            ->assertSee('data-currency-value', false);
    }
}
