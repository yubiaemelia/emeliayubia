<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRouteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'route_code' => ['required', 'string', 'max:255', 'unique:routes,route_code'],
            'route_name' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'route_code.required' => 'The route code is required.',
            'route_code.unique' => 'This route code already exists.',
            'route_name.required' => 'The route name is required.',
        ];
    }
}