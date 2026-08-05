<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::table('clients')->orderBy('id')->each(function (object $client): void {
            DB::table('clients')->where('id', $client->id)->update([
                'phone' => $client->phone === null ? null : preg_replace('/\D+/', '', $client->phone),
                'document' => $client->document === null ? null : preg_replace('/\D+/', '', $client->document),
            ]);
        });
    }

    public function down(): void
    {
        // Valores brutos não podem ser convertidos de volta com segurança.
    }
};
