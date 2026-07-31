<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use OpenApi\Attributes as OA;

#[OA\Schema(
    schema: 'Menu',
    title: 'Menu Model',
    description: 'Menu item model representation',
    properties: [
        new OA\Property(
            property: 'id',
            type: 'integer',
            format: 'int64',
            description: 'Menu ID',
            example: 1
        ),
        new OA\Property(
            property: 'name',
            type: 'string',
            description: 'Menu item name',
            example: 'Dashboard'
        ),
        new OA\Property(
            property: 'slug',
            type: 'string',
            description: 'Menu item slug/URL segment',
            example: 'dashboard'
        ),
        new OA\Property(
            property: 'parent_id',
            type: 'integer',
            format: 'int64',
            nullable: true,
            description: 'ID of the parent menu item',
            example: null
        ),
        new OA\Property(
            property: 'order',
            type: 'integer',
            description: 'Order of the menu item',
            example: 1
        ),
        new OA\Property(
            property: 'created_at',
            type: 'string',
            format: 'date-time',
            description: 'Timestamp of creation',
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
            property: 'parent',
            ref: '#/components/schemas/Menu',
            nullable: true,
            description: 'Parent menu item object'
        ),
        new OA\Property(
            property: 'children',
            type: 'array',
            description: 'Child menu items',
            items: new OA\Items(
                ref: '#/components/schemas/Menu'
            )
        ),
        new OA\Property(
            property: 'pages',
            type: 'array',
            description: 'Associated pages',
            items: new OA\Items(
                ref: '#/components/schemas/Page'
            )
        ),
    ],
    required: [
        'name',
        'slug',
        'order'
    ]
)]
class Menu extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'parent_id',
        'order',
    ];

    /**
     * Parent menu relationship.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(
            Menu::class,
            'parent_id'
        );
    }

    /**
     * Child menu relationship.
     */
    public function children(): HasMany
    {
        return $this->hasMany(
            Menu::class,
            'parent_id'
        )->orderBy('order');
    }

    /**
     * Pages associated with this menu.
     */
    public function pages(): HasMany
    {
        return $this->hasMany(Page::class);
    }
}
