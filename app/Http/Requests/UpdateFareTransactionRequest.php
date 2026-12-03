<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateFareTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'passenger_card_id' => ['required', 'integer', 'exists:passenger_cards,id'],
            'jeepney_id' => ['required', 'integer', 'exists:jeepneys,id'],
            'boarding_stage_id' => ['required', 'integer', 'exists:route_stages,id'],
            'alighting_stage_id' => [
                'required',
                'integer',
                'different:boarding_stage_id',
                'exists:route_stages,id',
            ],
            'distance_km' => ['required', 'numeric', 'gt:0'],
            'tapped_in_at' => ['required', 'date'],
            'tapped_out_at' => ['required', 'date', 'after:tapped_in_at'],
        ];
    }

    public function messages(): array
    {
        return [
            'passenger_card_id.required' => 'A passenger card is required for the transaction.',
            'jeepney_id.required' => 'The jeepney is required for the transaction.',
            'boarding_stage_id.required' => 'The boarding stage is required.',
            'alighting_stage_id.required' => 'The alighting stage is required.',
            'alighting_stage_id.different' => 'The alighting stage must be different from the boarding stage.',
            'distance_km.required' => 'The trip distance is required.',
            'distance_km.gt' => 'The trip distance must be greater than zero.',
            'tapped_in_at.required' => 'The tap-in timestamp is required.',
            'tapped_out_at.required' => 'The tap-out timestamp is required.',
            'tapped_out_at.after' => 'The tap-out time must be after the tap-in time.',
        ];
    }
}
