<?php

namespace App\Http\Controllers;

use App\Models\FareTransaction;
use App\Models\Jeepney;
use App\Models\PassengerCard;
use App\Models\Route;
use App\Models\RouteStage;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $startOfDay = now()->startOfDay();
        $startOfTomorrow = $startOfDay->copy()->addDay();
        $dailyFareStats = FareTransaction::query()
            ->where('tapped_in_at', '>=', $startOfDay)
            ->where('tapped_in_at', '<', $startOfTomorrow)
            ->selectRaw('COUNT(*) as trips_today, COALESCE(SUM(calculated_fare), 0) as fares_today')
            ->first();

        return Inertia::render('dashboard', [
            'stats' => [
                'tripsToday' => (int) $dailyFareStats->trips_today,
                'faresToday' => (float) $dailyFareStats->fares_today,
                'totalFareCollected' => (float) FareTransaction::query()->sum('calculated_fare'),
                'activeCards' => PassengerCard::query()->count(),
                'registeredJeepneys' => Jeepney::query()->count(),
            ],
            'routes' => Route::query()
                ->select(['id', 'route_code', 'route_name'])
                ->withCount(['jeepneys', 'routeStages'])
                ->with('routeStages:id,route_id,stage_name,stage_order')
                ->orderBy('route_code')
                ->limit(100)
                ->get(),
            'jeepneys' => Jeepney::query()
                ->select(['id', 'jeepney_plate', 'route_id'])
                ->with('route:id,route_code,route_name')
                ->orderBy('jeepney_plate')
                ->limit(100)
                ->get(),
            'passengerCards' => PassengerCard::query()
                ->select(['id', 'passenger_card_no', 'card_type', 'card_balance'])
                ->orderByDesc('created_at')
                ->limit(100)
                ->get(),
            'routeStages' => RouteStage::query()
                ->select(['id', 'route_id', 'stage_name', 'stage_order'])
                ->with('route:id,route_code,route_name')
                ->orderBy('route_id')
                ->orderBy('stage_order')
                ->limit(200)
                ->get(),
            'recentTrips' => FareTransaction::query()
                ->select([
                    'id',
                    'passenger_card_id',
                    'jeepney_id',
                    'boarding_stage_id',
                    'alighting_stage_id',
                    'calculated_fare',
                    'distance_km',
                    'balance_before',
                    'balance_after',
                    'tapped_in_at',
                    'tapped_out_at',
                ])
                ->with([
                    'passengerCard:id,passenger_card_no',
                    'jeepney:id,jeepney_plate',
                    'boardingStage:id,stage_name',
                    'alightingStage:id,stage_name',
                ])
                ->latest('tapped_in_at')
                ->limit(12)
                ->get(),
        ]);
    }
}