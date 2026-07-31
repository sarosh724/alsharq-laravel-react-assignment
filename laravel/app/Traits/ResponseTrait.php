<?php

namespace App\Traits;

use OpenApi\Attributes as OA;

#[OA\Schema(
    schema: 'JsonResponse',
    title: 'Generic JSON Response',
    description: 'Standard API response structure',
    properties: [
        new OA\Property(
            property: 'status',
            type: 'boolean',
            description: 'Indicates if the request was successful',
            example: true
        ),
        new OA\Property(
            property: 'message',
            type: 'string',
            description: 'A human-readable message',
            example: 'Operation successful.'
        ),
        new OA\Property(
            property: 'data',
            type: 'object',
            nullable: true,
            description: 'The response data',
            example: ['key' => 'value']
        ),
    ],
    required: ['status', 'message']
)]
trait ResponseTrait
{
    public function jsonResponse(
        bool $type,
        $message = null,
        $data = [],
        int $code = 200
    ) {
        return response()->json([
            'status' => $type,
            'message' => $message,
            'data' => $data,
        ], $code);
    }
}
