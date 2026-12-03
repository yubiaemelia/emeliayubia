<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRouteRequest;
use App\Http\Requests\UpdateRouteRequest;
use App\Models\Route;
use App\Services\RouteService;

class RouteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json([
            'data' => Route::query()
                ->select(['id', 'route_code', 'route_name'])
                ->withCount(['jeepneys', 'routeStages'])
                ->orderBy('route_code')
                ->paginate(25),
        ]);
    }

    public function create()
    {
        return response()->json([
            'data' => [
                'route_code' => null,
                'route_name' => null,
            ],
        ]);
    }

    public function store(StoreRouteRequest $request, RouteService $routeService)
    {
        $route = $routeService->createRoute($request->validated());

        return response()->json([
            'data' => $route,
        ], 201);
    }

    public function show(Route $route)
    {
        return response()->json([
            'data' => $route->load(['jeepneys', 'routeStages']),
        ]);
    }

    public function update(UpdateRouteRequest $request, Route $route, RouteService $routeService)
    {
        $route = $routeService->updateRoute($route->id, $request->validated());

        return response()->json([
            'data' => $route->fresh(),
        ]);
    }

    public function destroy(Route $route, RouteService $routeService)
    {
        $routeService->deleteRoute($route->id);

        return response()->noContent();
    }
}
