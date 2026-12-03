<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreJeepneyRequest;
use App\Http\Requests\UpdateJeepneyRequest;
use App\Models\Jeepney;
use App\Services\JeepneyService;

class JeepneyController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Jeepney::query()
                ->select(['id', 'jeepney_plate', 'route_id'])
                ->with('route:id,route_code,route_name')
                ->orderBy('jeepney_plate')
                ->orderBy('id')
                ->paginate(25),
        ]);
    }

    public function create()
    {
        return response()->json([
            'data' => [
                'route_id' => null,
                'jeepney_plate' => null,
            ],
        ]);
    }

    public function store(StoreJeepneyRequest $request, JeepneyService $jeepneyService)
    {
        $validated = $request->validated();

        $jeepney = $jeepneyService->createJeepney($validated);

        return response()->json([
            'data' => $jeepney->load('route:id,route_code,route_name'),
        ], 201);
    }

    public function show(Jeepney $jeepney)
    {
        return response()->json([
            'data' => $jeepney->load('route:id,route_code,route_name'),
        ]);
    }

    public function update(UpdateJeepneyRequest $request, Jeepney $jeepney, JeepneyService $jeepneyService)
    {
        $validated = $request->validated();
        $jeepney = $jeepneyService->updateJeepney($jeepney->id, $validated);

        return response()->json([
            'data' => $jeepney->load('route:id,route_code,route_name'),
        ]);
    }

    public function destroy(Jeepney $jeepney, JeepneyService $jeepneyService)
    {
        $jeepneyService->deleteJeepney($jeepney->id);

        return response()->noContent();
    }
}
