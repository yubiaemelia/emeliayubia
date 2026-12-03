<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreRfidCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function prepareForValidation(): void
    {
        $this->merge([
            'passenger_card_no' => strtoupper(trim((string) $this->input('passenger_card_no', ''))),
        ]);
    }

    public function rules(): array
    {
        return [
            'passenger_card_no' => ['required', 'string', 'max:255', 'unique:passenger_cards,passenger_card_no'],
            'card_type' => ['required', 'in:Regular,Student,Senior'],
            'card_balance' => ['sometimes', 'required', 'numeric', 'min:0'],
        ];
    }
}
