<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ResponseTrait
{

    public function jsonResponse(bool $type, $message = null, $data = [], $code = 200)
    {
        return response()->json([
            'status' => $type,
            'message' => $message,
            'data' => $data
        ], 200);
    }
}
