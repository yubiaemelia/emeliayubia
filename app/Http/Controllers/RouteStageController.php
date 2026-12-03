<?php

namespace App\Http\Controllers;

use App\Http\Requests\IndexRouteStageRequest;
use App\Http\Requests\StoreRouteStageRequest;
use App\Http\Requests\UpdateRouteStageRequest;
use App\Models\RouteStage;
use App\Services\RouteStageService;

class RouteStageController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(IndexRouteStageRequest $request)
    {
        $filters = $request->validated();

        return response()->json([
            'data' => RouteStage::query()
                ->select(['id', 'route_id', 'stage_name', 'stage_order'])
                ->with('route:id,route_code,route_name')
                ->when(
                    $filters['route_id'] ?? null,
                    fn ($query, $routeId) => $query->where('route_id', $routeId)
                )
                ->orderBy('route_id')
                ->orderBy('stage_order')
                ->paginate(25),
        ]);
    }

    public function create()
    {
        return response()->json([
            'data' => [
                'route_id' => null,
                'stage_name' => null,
                'stage_order' => null,
            ],
        ]);
    }

    public function store(StoreRouteStageRequest $request, RouteStageService $routeStageService)
    {
        $routeStage = $routeStageService->createRouteStage($request->validated());

        return response()->json([
            'data' => $routeStage->load('route:id,route_code,route_name'),
        ], 201);
    }

    public function show(RouteStage $routeStage)
    {
        return response()->json([
            'data' => $routeStage->load('route:id,route_code,route_name'),
        ]);
    }

    public function update(UpdateRouteStageRequest $request, RouteStage $routeStage, RouteStageService $routeStageService)
    {
        $routeStage = $routeStageService->updateRouteStage($routeStage->id, $request->validated());

        return response()->json([
            'data' => $routeStage,
        ]);
    }

    public function destroy(RouteStage $routeStage, RouteStageService $routeStageService)
    {
        $routeStageService->deleteRouteStage($routeStage->id);

        return response()->noContent();
    }
}
