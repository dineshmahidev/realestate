<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->string('listing_code')->nullable()->after('id');
            $table->string('locality')->nullable()->after('location');
            $table->string('facing')->nullable()->after('type');
            $table->string('approval')->nullable()->after('facing');
            $table->unsignedInteger('price_lakhs')->nullable()->after('price');
            $table->string('posted_by')->default('Studio')->after('featured');
            $table->string('contact_phone')->nullable()->after('posted_by');
        });
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn([
                'listing_code',
                'locality',
                'facing',
                'approval',
                'price_lakhs',
                'posted_by',
                'contact_phone',
            ]);
        });
    }
};
