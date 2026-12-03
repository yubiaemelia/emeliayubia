<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRouteStageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'route_id' => ['required', 'integer', 'exists:routes,id'],
            'stage_name' => ['required', 'string', 'max:255'],
            'stage_order' => [
                'required',
                'integer',
                'min:1',
                Rule::unique('route_stages', 'stage_order')
                    ->where('route_id', $this->input('route_id', $this->route('routeStage')?->route_id))
                    ->ignore($this->route('routeStage')?->id),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'route_id.required' => 'The route is required.',
            'route_id.exists' => 'The selected route does not exist.',
            'stage_name.required' => 'The stage name is required.',
            'stage_order.required' => 'The stage order is required.',
            'stage_order.unique' => 'This stage order is already used for the selected route.',
        ];
    }
}