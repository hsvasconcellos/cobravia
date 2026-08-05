<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->string('id', 32)->primary();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('document')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('charges', function (Blueprint $table) {
            $table->string('id', 32)->primary();
            $table->string('client_id', 32);
            $table->string('description');
            $table->decimal('amount', 15, 2);
            $table->date('due_date');
            $table->string('pix_key')->nullable();
            $table->string('status', 12)->default('PENDING');
            $table->unsignedSmallInteger('reminder_days_before')->default(3);
            $table->boolean('remind_on_due_date')->default(true);
            $table->unsignedSmallInteger('reminder_days_after')->default(3);
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->foreign('client_id')->references('id')->on('clients')->cascadeOnDelete();
            $table->index(['status', 'due_date']);
        });

        Schema::create('email_settings', function (Blueprint $table) {
            $table->string('id', 32)->primary();
            $table->string('provider')->default('smtp');
            $table->string('sender_name')->default('Cobravia');
            $table->string('sender_email')->default('cobrancas@cobravia.com');
            $table->string('smtp_host')->nullable();
            $table->unsignedSmallInteger('smtp_port')->nullable();
            $table->string('smtp_user')->nullable();
            $table->text('smtp_pass')->nullable();
            $table->boolean('smtp_secure')->default(false);
            $table->text('resend_api_key')->nullable();
            $table->string('subject_before');
            $table->string('subject_due');
            $table->string('subject_after');
            $table->longText('template_html')->nullable();
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();
        });

        Schema::create('notification_logs', function (Blueprint $table) {
            $table->string('id', 32)->primary();
            $table->string('charge_id', 32)->nullable();
            $table->string('recipient_email');
            $table->string('recipient_name');
            $table->string('subject');
            $table->string('trigger_type', 16);
            $table->string('status', 8);
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->useCurrent();
            $table->foreign('charge_id')->references('id')->on('charges')->nullOnDelete();
            $table->index(['charge_id', 'trigger_type', 'sent_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
        Schema::dropIfExists('email_settings');
        Schema::dropIfExists('charges');
        Schema::dropIfExists('clients');
    }
};
