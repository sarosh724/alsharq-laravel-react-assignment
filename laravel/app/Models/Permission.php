<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use OpenApi\Attributes as OA;

#[OA\Schema(
    schema: 'Permission',
    title: 'Permission Model',
    description: 'Permission model representation',
    properties: [
        new OA\Property(
            property: 'id',
            type: 'integer',
            format: 'int64',
            description: 'Permission ID',
            example: 1
        ),
        new OA\Property(
            property: 'name',
            type: 'string',
            description: 'Permission name',
            example: 'View Users'
        ),
        new OA\Property(
            property: 'slug',
            type: 'string',
            description: 'Permission slug',
            example: 'view-users'
        ),
        new OA\Property(
            property: 'created_at',
            type: 'string',
            format: 'date-time',
            description: 'Timestamp of permission creation',
            example: '2023-01-01T12:00:00.000000Z'
        ),
        new OA\Property(
            property: 'updated_at',
            type: 'string',
            format: 'date-time',
            description: 'Timestamp of last update',
            example: '2023-01-01T12:00:00.000000Z'
        ),
    ],
    required: [
        'id',
        'name',
        'slug',
    ]
)]
class Permission extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
    ];

    /**
     * Roles assigned to this permission.
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(
            Role::class
        );
    }
}
