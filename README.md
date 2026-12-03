# Public Transit RFID Jeepney Tap-In/Tap-Out Fare System

## Midterm Architecture

The transit domain is normalized into five tables. The examination prompt did not include a raw dataset, so this design is based on the transit fields already present in the project rather than claiming to normalize an unavailable source file.

The assumed flat journey record contains passenger card number/type/balance, jeepney plate and route, route code/name, boarding and alighting stop names and order, distance, fare and balance snapshots, and tap timestamps. Repeating descriptive values are stored once in their owning tables:

| Table | Stored facts | Relationships and constraints |
| --- | --- | --- |
| `routes` | Unique route code and route name | One route has many jeepneys and ordered stops |
| `route_stages` | Stop name and order for one route | Unique `(route_id, stage_order)` |
| `jeepneys` | Unique plate and assigned route | Route foreign key; reassignment is blocked after trips exist |
| `passenger_cards` | Unique RFID number, card type, current balance | Card type is constrained to Regular, Student, or Senior |
| `fare_transactions` | Passenger, vehicle, stop pair, distance, fare/balance snapshots, timestamps | Foreign keys preserve trip history; transactions cannot be deleted |

Each descriptive attribute depends on its table's key. Route details, vehicle assignments, card details, and stop names are not duplicated into fare transactions. Fare and balance values on a transaction are immutable snapshots of that journey, not values recalculated from current card data.

The two primary service-backed resources are `Jeepney` and `FareTransaction`. Their resource controllers paginate and eager-load relationships, accept dedicated Form Requests, and delegate writes to services. Route, route-stage, and passenger-card writes also use transactional services so controllers remain focused on HTTP input and responses.

Fare business rules are implemented in `App\Services\FareTransactionService`: PHP 10.00 per kilometer, with a 20% discount for Student and Senior cards; the trip stages must follow the assigned route and stage order; and the card must have sufficient balance. Card balance deductions and transaction creation occur atomically.

## Development

Install dependencies with `composer install` and `npm install`. Configure `.env`, generate the application key with `php artisan key:generate`, then run migrations with `php artisan migrate`. Start the application with `php artisan serve` and Vite with `npm run dev`. Build production assets with `npm run build`; run tests with `php artisan test`.
