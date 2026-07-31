<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use OpenApi\Attributes as OA;

#[OA\Schema(
    schema: 'User',
    title: 'User Model',
    description: 'User model representation',
    properties: [
        new OA\Property(
            property: 'id',
            type: 'integer',
            format: 'int64',
            description: 'User ID',
            example: 1
        ),
        new OA\Property(
            property: 'name',
            type: 'string',
            description: 'User name',
            example: 'John Doe'
        ),
        new OA\Property(
            property: 'email',
            type: 'string',
            format: 'email',
            description: 'User email address',
            example: 'john.doe@example.com'
        ),
        new OA\Property(
            property: 'email_verified_at',
            type: 'string',
            format: 'date-time',
            nullable: true,
            description: 'Timestamp of email verification',
            example: '2023-01-01T12:00:00.000000Z'
        ),
        new OA\Property(
            property: 'role_id',
            type: 'integer',
            format: 'int64',
            description: 'Foreign key for Role',
            example: 1
        ),
        new OA\Property(
            property: 'created_at',
            type: 'string',
            format: 'date-time',
            description: 'Timestamp of user creation',
            example: '2023-01-01T12:00:00.000000Z'
        ),
        new OA\Property(
            property: 'updated_at',
            type: 'string',
            format: 'date-time',
            description: 'Timestamp of last update',
            example: '2023-01-01T12:00:00.000000Z'
        ),
        new OA\Property(
            property: 'role',
            ref: '#/components/schemas/Role',
            nullable: true,
            description: 'User role object'
        ),
    ],
    required: [
        'id',
        'name',
        'email',
        'role_id'
    ]
)]
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * User role.
     */
    public function role(): BelongsTo
    {
        return $this->belongsTo(
            Role::class,
            'role_id'
        );
    }

    /**
     * Determine whether the user's role has a permission.
     */
    public function hasPermission(string $slug): bool
    {
        return $this->role?->permissions
            ->contains('slug', $slug) ?? false;
    }
}
