<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiResourceRoutesTest extends TestCase
{
    use RefreshDatabase;

    public function test_transport_resource_routes_are_available(): void
    {
        $this->getJson('/api/routes')->assertOk();
        $this->getJson('/api/route-stages')->assertOk();
        $this->getJson('/api/jeepneys')->assertOk();
        $this->getJson('/api/passenger-cards')->assertOk();
        $this->getJson('/api/fare-transactions')->assertOk();
    }

    public function test_route_stage_index_validates_route_filter(): void
    {
        $this->getJson('/api/route-stages?route_id=invalid')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('route_id');
    }
}
