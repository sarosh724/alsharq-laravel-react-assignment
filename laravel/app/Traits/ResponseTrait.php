<?php

namespace App\Traits;

use Illuminate\Http\JsonResponse;

trait ResponseTrait
{
    public function formModal(string $title, string $view, array $data = [])
    {
        $result["title"] = $title;
        $result["html"] = view($view, $data)->render();

        return response()->json($result);
    }

    public function jsonResponse(string $type = null, $message, $data = [], $url='', $code = 200)
    {
        if($url != '') {
        return response()->json([
            'status' => $code,
            'message' => $message,
            'data' => $data,
            'url' => $url
        ], 200);
        }

        return response()->json([
            'status' => $code,
            'message' => $message,
            'data' => $data
        ], 200);
    }

    public function success($message, $data = [], $code = 200): JsonResponse
    {
        return $this->response(true, $message, $data, $code);
    }

    public function error($message, $data = [], $code = 400): JsonResponse
    {
        return $this->response(false, $message, $data, $code);
    }

    public function response($status, $message, $data, $code): JsonResponse
    {
        return response()->json([
            'status' => $code,
            'message' => $message,
            'data' => $data
        ], 200);
    }
}
