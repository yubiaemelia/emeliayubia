<?php

namespace App\Services;

use App\Models\PassengerCard;
use Illuminate\Support\Facades\DB;

class PassengerCardService
{
    public function createPassengerCard(array $data): PassengerCard
    {
        return DB::transaction(function () use ($data) {
            $data['passenger_card_no'] = strtoupper(trim($data['passenger_card_no']));

            return PassengerCard::create($data);
        });
    }

    public function updatePassengerCard(int $id, array $data): PassengerCard
    {
        return DB::transaction(function () use ($id, $data) {
            $card = PassengerCard::lockForUpdate()->findOrFail($id);
            $data['passenger_card_no'] = strtoupper(trim($data['passenger_card_no']));
            $card->update($data);

            return $card->fresh();
        });
    }

    public function deletePassengerCard(int $id): void
    {
        DB::transaction(function () use ($id) {
            $card = PassengerCard::lockForUpdate()->findOrFail($id);

            if ($card->fareTransactions()->exists()) {
                abort(409, 'A passenger card with fare transactions cannot be deleted.');
            }

            $card->delete();
        });
    }
}