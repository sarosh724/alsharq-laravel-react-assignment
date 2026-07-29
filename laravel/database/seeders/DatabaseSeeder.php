<?php

namespace Database\Seeders;

use App\Models\ChallengeParticipantType;
use App\Models\ChallengeScoringType;
use App\Models\ChallengeType;
use App\Models\PaymentType;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $statusSeeder = new StatusSeeder();
        $statusSeeder->run();

        User::create([
            'name' => 'Admin',
            'email' => 'admin@alsharqtech.com',
            'password' => Hash::make("password@123"),
            'phone' => '12345678',
            'image' => '',
        ]);
    }
}
