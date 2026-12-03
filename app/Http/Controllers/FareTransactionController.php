<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreFareTransactionRequest;
use App\Http\Requests\UpdateFareTransactionRequest;
use App\Models\FareTransaction;
use App\Services\FareTransactionService;
use Illuminate\Http\JsonResponse;

class FareTransactionController extends Controller
{
    private const RELATIONS = [
        'passengerCard',
        'jeepney',
        'boardingStage',
        'alightingStage',
    ];

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => FareTransaction::query()
                ->with(self::RELATIONS)
                ->latest()
                ->paginate(25),
        ]);
    }

    public function store(StoreFareTransactionRequest $request, FareTransactionService $fareTransactionService): JsonResponse
    {
        $validated = $request->validated();

        $transaction = $fareTransactionService->createTransaction($validated);

        return $this->transactionResponse($transaction, 201);
    }

    public function show(FareTransaction $fareTransaction): JsonResponse
    {
        return $this->transactionResponse($fareTransaction);
    }

    public function update(
        UpdateFareTransactionRequest $request,
        FareTransaction $fareTransaction,
        FareTransactionService $fareTransactionService
    ): JsonResponse {
        $validated = $request->validated();
        $transaction = $fareTransactionService->updateTransaction($fareTransaction->id, $validated);

        return $this->transactionResponse($transaction);
    }

    public function destroy(FareTransaction $fareTransaction): JsonResponse
    {
        return response()->json([
            'message' => 'Fare transactions are immutable and cannot be deleted.',
        ], 409);
    }

    private function transactionResponse(
        FareTransaction $transaction,
        int $status = 200
    ): JsonResponse {
        return response()->json([
            'data' => $transaction->load(self::RELATIONS),
        ], $status);
    }
}
