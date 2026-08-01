<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class PageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'menu' => new MenuResource($this->whenLoaded('menu')),
            'title' => $this->title,
            'slug' => $this->slug,
            'body' => $this->body,
            'cover_image' => $this->cover_image
                ? url($this->cover_image)
                : null,
            'status' => $this->status,
            'publish_date' => showDateTime($this->publish_date),
            'created_by' => $this->whenLoaded('creator', fn() => $this->creator?->name),
            'updated_by' => $this->whenLoaded('updater', fn() => $this->updater?->name),
            'deleted_at' => $this->deleted_at,
            'created_at' => showDateTime($this->created_at),
        ];
    }
}
