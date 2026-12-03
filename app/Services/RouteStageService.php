<?php

namespace App\Services;

use App\Models\RouteStage;
use Illuminate\Support\Facades\DB;

class RouteStageService
{
    public function createRouteStage(array $data): RouteStage
    {
        return DB::transaction(function () use ($data) {
            $data['stage_name'] = trim($data['stage_name']);

            return RouteStage::create($data);
        });
    }

    public function updateRouteStage(int $id, array $data): RouteStage
    {
        return DB::transaction(function () use ($id, $data) {
            $stage = RouteStage::lockForUpdate()->findOrFail($id);
            $routeOrOrderChanged = (int) $data['route_id'] !== (int) $stage->route_id
                || (int) $data['stage_order'] !== (int) $stage->stage_order;

            if (
                $routeOrOrderChanged
                && ($stage->boardingTransactions()->exists() || $stage->alightingTransactions()->exists())
            ) {
                abort(409, 'A stage used by fare transactions cannot change route or order.');
            }

            $data['stage_name'] = trim($data['stage_name']);
            $stage->update($data);

            return $stage->fresh()->load('route:id,route_code,route_name');
        });
    }

    public function deleteRouteStage(int $id): void
    {
        DB::transaction(function () use ($id) {
            $stage = RouteStage::lockForUpdate()->findOrFail($id);

            if ($stage->boardingTransactions()->exists() || $stage->alightingTransactions()->exists()) {
                abort(409, 'A stage referenced by fare transactions cannot be deleted.');
            }

            $stage->delete();
        });
    }
}