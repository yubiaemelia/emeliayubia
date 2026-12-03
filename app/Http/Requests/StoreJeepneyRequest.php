<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreJeepneyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function prepareForValidation(): void
    {
        $this->merge([
            'jeepney_plate' => strtoupper(trim((string) $this->input('jeepney_plate', ''))),
        ]);
    }

    public function rules(): array
    {
        return [
            'jeepney_plate' => ['required', 'string', 'max:255', 'unique:jeepneys,jeepney_plate'],
            'route_id' => ['required', 'integer', 'exists:routes,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'jeepney_plate.required' => 'The jeepney plate number is required.',
            'jeepney_plate.unique' => 'This jeepney plate number already exists.',
            'route_id.required' => 'The assigned route is required.',
            'route_id.exists' => 'The selected route does not exist.',
        ];
    }
}
