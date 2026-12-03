<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_authenticated_users_are_sent_to_the_dashboard_from_home()
    {
        $this->actingAs(User::factory()->create());

        $this->get('/')->assertRedirect(route('dashboard'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $this->actingAs($user = User::factory()->create());

        $this->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->has('stats.tripsToday')
                ->has('stats.faresToday')
                ->has('stats.activeCards')
                ->has('stats.registeredJeepneys')
                ->has('routes')
                ->has('jeepneys')
                ->has('passengerCards')
                ->has('routeStages')
                ->has('recentTrips'));
    }

    public function test_transit_setup_can_record_a_fare_trip_and_update_the_card_balance()
    {
        $routeId = $this->postJson('/api/routes', [
            'route_code' => ' test-01 ',
            'route_name' => '  Test Route  ',
        ])->assertCreated()->json('data.id');

        $this->assertDatabaseHas('routes', [
            'id' => $routeId,
            'route_code' => 'TEST-01',
            'route_name' => 'Test Route',
        ]);

        $boardingStageId = $this->postJson('/api/route-stages', [
            'route_id' => $routeId,
            'stage_name' => '  First Stop  ',
            'stage_order' => 1,
        ])->assertCreated()->json('data.id');

        $this->assertDatabaseHas('route_stages', [
            'id' => $boardingStageId,
            'stage_name' => 'First Stop',
        ]);

        $alightingStageId = $this->postJson('/api/route-stages', [
            'route_id' => $routeId,
            'stage_name' => 'Second Stop',
            'stage_order' => 2,
        ])->assertCreated()->json('data.id');

        $jeepneyId = $this->postJson('/api/jeepneys', [
            'jeepney_plate' => 'test 123',
            'route_id' => $routeId,
        ])->assertCreated()->json('data.id');

        $this->assertDatabaseHas('jeepneys', [
            'id' => $jeepneyId,
            'jeepney_plate' => 'TEST 123',
        ]);

        $cardId = $this->postJson('/api/passenger-cards', [
            'passenger_card_no' => ' test-001 ',
            'card_type' => 'Regular',
            'card_balance' => 100,
        ])->assertCreated()->json('data.id');

        $this->assertDatabaseHas('passenger_cards', [
            'id' => $cardId,
            'passenger_card_no' => 'TEST-001',
        ]);

        $yesterday = now()->subDay();
        $this->postJson('/api/fare-transactions', [
            'passenger_card_id' => $cardId,
            'jeepney_id' => $jeepneyId,
            'boarding_stage_id' => $boardingStageId,
            'alighting_stage_id' => $alightingStageId,
            'distance_km' => 1.5,
            'tapped_in_at' => $yesterday->toDateTimeString(),
            'tapped_out_at' => $yesterday->copy()->addMinutes(20)->toDateTimeString(),
        ])->assertCreated();

        $this->postJson('/api/fare-transactions', [
            'passenger_card_id' => $cardId,
            'jeepney_id' => $jeepneyId,
            'boarding_stage_id' => $boardingStageId,
            'alighting_stage_id' => $alightingStageId,
            'distance_km' => 1.5,
            'tapped_in_at' => now()->subMinutes(2)->toDateTimeString(),
            'tapped_out_at' => now()->toDateTimeString(),
        ])->assertCreated()->assertJsonPath('data.calculated_fare', '15.00');

        $this->assertDatabaseHas('passenger_cards', [
            'id' => $cardId,
            'card_balance' => '70.00',
        ]);

        $this->actingAs(User::factory()->create())
            ->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.tripsToday', 1)
                ->where('stats.faresToday', 15)
                ->has('recentTrips', 2));
    }

    public function test_jeepney_cannot_be_reassigned_or_deleted_after_a_fare_transaction()
    {
        $routeId = $this->postJson('/api/routes', [
            'route_code' => 'JEEPNEY-01',
            'route_name' => 'Jeepney Test Route',
        ])->assertCreated()->json('data.id');

        $otherRouteId = $this->postJson('/api/routes', [
            'route_code' => 'JEEPNEY-02',
            'route_name' => 'Other Test Route',
        ])->assertCreated()->json('data.id');

        $boardingStageId = $this->postJson('/api/route-stages', [
            'route_id' => $routeId,
            'stage_name' => 'Boarding',
            'stage_order' => 1,
        ])->assertCreated()->json('data.id');

        $alightingStageId = $this->postJson('/api/route-stages', [
            'route_id' => $routeId,
            'stage_name' => 'Alighting',
            'stage_order' => 2,
        ])->assertCreated()->json('data.id');

        $jeepneyId = $this->postJson('/api/jeepneys', [
            'jeepney_plate' => 'test jeepney',
            'route_id' => $routeId,
        ])->assertCreated()->json('data.id');

        $cardId = $this->postJson('/api/passenger-cards', [
            'passenger_card_no' => 'JEEPNEY-CARD',
            'card_type' => 'Regular',
            'card_balance' => 100,
        ])->assertCreated()->json('data.id');

        $this->postJson('/api/fare-transactions', [
            'passenger_card_id' => $cardId,
            'jeepney_id' => $jeepneyId,
            'boarding_stage_id' => $boardingStageId,
            'alighting_stage_id' => $alightingStageId,
            'distance_km' => 1,
            'tapped_in_at' => now()->subMinutes(10)->toDateTimeString(),
            'tapped_out_at' => now()->toDateTimeString(),
        ])->assertCreated();

        $this->patchJson("/api/jeepneys/{$jeepneyId}", [
            'jeepney_plate' => 'TEST JEEPNEY',
            'route_id' => $otherRouteId,
        ])->assertConflict()
            ->assertJsonPath('message', 'A jeepney with fare transactions cannot be assigned to another route.');

        $this->deleteJson("/api/jeepneys/{$jeepneyId}")
            ->assertConflict()
            ->assertJsonPath('message', 'A jeepney with fare transactions cannot be deleted.');

        $this->assertDatabaseHas('jeepneys', [
            'id' => $jeepneyId,
            'route_id' => $routeId,
        ]);
    }
}
