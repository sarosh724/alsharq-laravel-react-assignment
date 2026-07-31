<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use OpenApi\Attributes as OA;

#[OA\Schema(
    schema: 'Page',
    title: 'Page Model',
    description: 'Page model representation',
    properties: [
        new OA\Property(
            property: 'id',
            type: 'integer',
            format: 'int64',
            description: 'Page ID',
            example: 1
        ),
        new OA\Property(
            property: 'menu_id',
            type: 'integer',
            format: 'int64',
            nullable: true,
            description: 'ID of the associated menu item',
            example: 1
        ),
        new OA\Property(
            property: 'title',
            type: 'string',
            description: 'Page title',
            example: 'About Us'
        ),
        new OA\Property(
            property: 'slug',
            type: 'string',
            description: 'Page slug',
            example: 'about-us'
        ),
        new OA\Property(
            property: 'body',
            type: 'string',
            description: 'Page content body',
            example: 'This is the content of the about us page.'
        ),
        new OA\Property(
            property: 'cover_image',
            type: 'string',
            nullable: true,
            description: 'URL to the cover image',
            example: 'https://example.com/images/cover.jpg'
        ),
        new OA\Property(
            property: 'status',
            type: 'string',
            enum: [
                'draft',
                'published'
            ],
            description: 'Publication status of the page',
            example: 'published'
        ),
        new OA\Property(
            property: 'publish_date',
            type: 'string',
            format: 'date-time',
            nullable: true,
            description: 'Date and time when the page should be published',
            example: '2023-01-01T12:00:00.000000Z'
        ),
        new OA\Property(
            property: 'created_by',
            type: 'integer',
            format: 'int64',
            description: 'ID of the user who created the page',
            example: 1
        ),
        new OA\Property(
            property: 'updated_by',
            type: 'integer',
            format: 'int64',
            description: 'ID of the user who last updated the page',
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
            property: 'deleted_at',
            type: 'string',
            format: 'date-time',
            nullable: true,
            description: 'Timestamp of soft deletion',
            example: '2023-01-01T12:00:00.000000Z'
        ),
        new OA\Property(
            property: 'menu',
            ref: '#/components/schemas/Menu',
            nullable: true,
            description: 'Associated menu item object'
        ),
        new OA\Property(
            property: 'creator',
            ref: '#/components/schemas/User',
            description: 'User who created the page'
        ),
        new OA\Property(
            property: 'updater',
            ref: '#/components/schemas/User',
            description: 'User who last updated the page'
        ),
    ],
    required: [
        'title',
        'slug',
        'body',
        'status',
        'created_by',
        'updated_by'
    ]
)]
class Page extends Model
{
    use HasFactory, SoftDeletes;

    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    protected $fillable = [
        'menu_id',
        'title',
        'slug',
        'body',
        'cover_image',
        'status',
        'publish_date',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'publish_date' => 'datetime',
        ];
    }

    /**
     * Associated menu item.
     */
    public function menu(): BelongsTo
    {
        return $this->belongsTo(
            Menu::class,
            'menu_id'
        );
    }

    /**
     * User who created the page.
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by'
        );
    }

    /**
     * User who last updated the page.
     */
    public function updater(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'updated_by'
        );
    }

    /**
     * Only published pages whose publish date
     * has passed or has no publish date.
     */
    public function scopeVisible(Builder $query): Builder
    {
        return $query
            ->where('status', self::STATUS_PUBLISHED)
            ->where(
                fn ($q) => $q
                    ->whereNull('publish_date')
                    ->orWhere('publish_date', '<=', now())
            );
    }
}
