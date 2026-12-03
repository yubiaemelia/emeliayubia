<?php

namespace App\Services;

use App\Models\Route;
use Illuminate\Support\Facades\DB;

class RouteService
{
    public function createRoute(array $data): Route
    {
        return DB::transaction(fn () => Route::create($this->sanitize($data)));
    }

    public function updateRoute(int $id, array $data): Route
    {
        return DB::transaction(function () use ($id, $data) {
            $route = Route::lockForUpdate()->findOrFail($id);
            $route->update($this->sanitize($data));

            return $route->fresh();
        });
    }

    public function deleteRoute(int $id): void
    {
        DB::transaction(function () use ($id) {
            $route = Route::lockForUpdate()->findOrFail($id);

            if ($route->jeepneys()->exists() || $route->routeStages()->exists()) {
                abort(409, 'A route with jeepneys or stages cannot be deleted.');
            }

            $route->delete();
        });
    }

    private function sanitize(array $data): array
    {
        $data['route_code'] = strtoupper(trim($data['route_code']));
        $data['route_name'] = trim($data['route_name']);

        return $data;
    }
}