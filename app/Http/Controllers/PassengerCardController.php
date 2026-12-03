<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePassengerCardRequest;
use App\Http\Requests\UpdatePassengerCardRequest;
use App\Models\PassengerCard;
use App\Services\PassengerCardService;

class PassengerCardController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json([
            'data' => PassengerCard::query()
                ->select(['id', 'passenger_card_no', 'card_type', 'card_balance'])
                ->orderBy('passenger_card_no')
                ->orderBy('id')
                ->paginate(25),
        ]);
    }

    public function create()
    {
        return response()->json([
            'data' => [
                'passenger_card_no' => null,
                'card_type' => 'Regular',
                'card_balance' => 0,
            ],
        ]);
    }

    public function store(StorePassengerCardRequest $request, PassengerCardService $passengerCardService)
    {
        $passengerCard = $passengerCardService->createPassengerCard($request->validated());

        return response()->json([
            'data' => $passengerCard,
        ], 201);
    }

    public function show(PassengerCard $passengerCard)
    {
        return response()->json([
            'data' => $passengerCard->loadCount('fareTransactions'),
        ]);
    }

    public function update(UpdatePassengerCardRequest $request, PassengerCard $passengerCard, PassengerCardService $passengerCardService)
    {
        $passengerCard = $passengerCardService->updatePassengerCard($passengerCard->id, $request->validated());

        return response()->json([
            'data' => $passengerCard->fresh(),
        ]);
    }

    public function destroy(PassengerCard $passengerCard, PassengerCardService $passengerCardService)
    {
        $passengerCardService->deletePassengerCard($passengerCard->id);

        return response()->noContent();
    }
}
