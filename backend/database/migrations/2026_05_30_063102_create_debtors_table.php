<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('debtors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('contact_number', 20)->nullable();
            $table->string('address')->nullable();
            $table->decimal('total_debt', 12, 2);
            $table->decimal('daily_payment', 10, 2);
            $table->date('start_date');
            $table->enum('status', ['active', 'fully_paid', 'paused', 'overdue'])->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('debtors');
    }
};
