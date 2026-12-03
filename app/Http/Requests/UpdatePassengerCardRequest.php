<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePassengerCardRequest extends FormRequest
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
        return [
            'passenger_card_no' => [
                'required',
                'string',
                'max:255',
                Rule::unique('passenger_cards', 'passenger_card_no')->ignore($this->route('passengerCard')?->id),
            ],
            'card_type' => ['required', 'in:Regular,Student,Senior'],
        ];
    }

    public function messages(): array
    {
        return [
            'passenger_card_no.required' => 'The passenger card number is required.',
            'passenger_card_no.unique' => 'This passenger card number is already registered.',
            'card_type.required' => 'The card type is required.',
            'card_type.in' => 'The card type must be Regular, Student, or Senior.',
        ];
    }
}