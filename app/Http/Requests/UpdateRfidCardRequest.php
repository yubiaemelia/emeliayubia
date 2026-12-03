<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRfidCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function prepareForValidation(): void
    {
        $this->merge([
            'passenger_card_no' => strtoupper(trim((string) $this->input('passenger_card_no', $this->route('passengerCard')?->passenger_card_no ?? ''))),
        ]);
    }

    public function rules(): array
    {
        $cardId = $this->route('passengerCard')?->id;

        return [
            'passenger_card_no' => [
                'required',
                'string',
                'max:255',
                Rule::unique('passenger_cards', 'passenger_card_no')->ignore($cardId),
            ],
            'card_type' => ['required', 'in:Regular,Student,Senior'],
        ];
    }
}
