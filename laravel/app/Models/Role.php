<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use OpenApi\Attributes as OA; // Add this line

#[OA\Schema(
    schema: 'Role',
    title: 'Role Model',
    description: 'Role model representation',
    properties: [
        new OA\Property(property: 'id', type: 'integer', format: 'int64', description: 'Role ID', example: 1),
        new OA\Property(property: 'name', type: 'string', description: 'Role name', example: 'Administrator'),
        new OA\Property(property: 'slug', type: 'string', description: 'Role slug', example: 'admin'),
        new OA\Property(
            property: 'permissions',
            type: 'array',
            description: 'List of permissions for this role',
            items: new OA\Items(ref: '#/components/schemas/Permission')
        ),
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time', description: 'Timestamp of role creation', example: '2023-01-01T12:00:00.000000Z'),
        new OA\Property(property: 'updated_at', type: 'string', format: 'date-time', description: 'Timestamp of last update', example: '2023-01-01T12:00:00.000000Z'),
    ],
    required: ['id', 'name', 'slug']
)]
class Role extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug'];

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class);
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }
}
