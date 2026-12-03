<?php

namespace App\Services;

use App\Models\Jeepney;
use Illuminate\Support\Facades\DB;

class JeepneyService
{
    public function createJeepney(array $data): Jeepney
    {
        $data['jeepney_plate'] = $this->sanitizePlate($data['jeepney_plate']);

        return Jeepney::create($data);
    }

    public function updateJeepney(int $id, array $data): Jeepney
    {
        return DB::transaction(function () use ($id, $data) {
            $jeepney = Jeepney::lockForUpdate()->findOrFail($id);

            if (
                (int) $data['route_id'] !== (int) $jeepney->route_id
                && $jeepney->fareTransactions()->exists()
            ) {
                abort(409, 'A jeepney with fare transactions cannot be assigned to another route.');
            }

            $data['jeepney_plate'] = $this->sanitizePlate($data['jeepney_plate']);
            $jeepney->update($data);

            return $jeepney;
        });
    }

    public function deleteJeepney(int $id): void
    {
        DB::transaction(function () use ($id) {
            $jeepney = Jeepney::lockForUpdate()->findOrFail($id);

            if ($jeepney->fareTransactions()->exists()) {
                abort(409, 'A jeepney with fare transactions cannot be deleted.');
            }

            $jeepney->delete();
        });
    }

    private function sanitizePlate(string $plate): string
    {
        return strtoupper(trim($plate));
    }
}
