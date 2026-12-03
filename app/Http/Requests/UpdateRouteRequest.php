<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRouteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'route_code' => [
                'required',
                'string',
                'max:255',
                Rule::unique('routes', 'route_code')->ignore($this->route('route')?->id),
            ],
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