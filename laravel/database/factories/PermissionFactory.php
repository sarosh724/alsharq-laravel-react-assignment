<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class PermissionFactory extends Factory
{
    public function definition(): array
    {
        $word = $this->faker->unique()->word();

        return [
            'name' => ucfirst($word),
            'slug' => 'pages.' . $word,
        ];
    }
}
