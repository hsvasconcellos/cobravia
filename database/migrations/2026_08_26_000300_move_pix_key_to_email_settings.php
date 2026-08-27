<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('email_settings', function (Blueprint $table) {
            $table->string('pix_key')->nullable()->after('sender_email');
        });

        Schema::table('charges', function (Blueprint $table) {
            $table->dropColumn('pix_key');
        });
    }

    public function down(): void
    {
        Schema::table('charges', function (Blueprint $table) {
            $table->string('pix_key')->nullable()->after('due_date');
        });

        Schema::table('email_settings', function (Blueprint $table) {
            $table->dropColumn('pix_key');
        });
    }
};
