<?php

namespace App\Http\Requests\API;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator as ValidationValidator;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class UpdatePageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'menu_id' => ['nullable', 'exists:menus,id'],
            'title' => ['sometimes', 'string', 'max:255'],
            'body' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'image', 'max:2048'],
            'status' => ['sometimes', Rule::in(['draft', 'published'])],
            'publish_date' => ['nullable', 'date'],
        ];
    }

    protected function failedValidation(ValidationValidator $validator)
    {
        throw new HttpResponseException(
            response()->json([
                'status' => false,
                'message' => $validator->errors()->first(),
            ], 422)
        );
    }
}
