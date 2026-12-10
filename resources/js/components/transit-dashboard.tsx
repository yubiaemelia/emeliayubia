import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { router } from '@inertiajs/react';
import {
    BusFront,
    BookOpen,
    Check,
    CircleDollarSign,
    CreditCard,
    Eye,
    Github,
    LayoutDashboard,
    MapPinned,
    Pencil,
    Plus,
    Route as RouteIcon,
    Trash2,
    Wallet,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';

export interface TransitDashboardProps {
    stats: {
        tripsToday: number;
        faresToday: number;
        totalFareCollected: number;
        activeCards: number;
        registeredJeepneys: number;
    };
    routes: TransitRoute[];
    jeepneys: Jeepney[];
    passengerCards: PassengerCard[];
    routeStages: RouteStage[];
    recentTrips: FareTrip[];
}

interface TransitRoute {
    id: number;
    route_code: string;
    route_name: string;
    jeepneys_count: number;
    route_stages_count: number;
    route_stages: RouteStage[];
}

interface RouteStage {
    id: number;
    route_id: number;
    stage_name: string;
    stage_order: number;
    route?: Pick<TransitRoute, 'id' | 'route_code' | 'route_name'>;
}

interface Jeepney {
    id: number;
    jeepney_plate: string;
    route_id: number;
    route: Pick<TransitRoute, 'id' | 'route_code' | 'route_name'>;
}

interface PassengerCard {
    id: number;
    passenger_card_no: string;
    card_type: 'Regular' | 'Student' | 'Senior';
    card_balance: string;
}

interface FareTrip {
    id: number;
    calculated_fare: string;
    distance_km: string;
    balance_before: string;
    balance_after: string;
    tapped_in_at: string;
    tapped_out_at: string;
    passenger_card: Pick<PassengerCard, 'passenger_card_no'>;
    jeepney: Pick<Jeepney, 'jeepney_plate'>;
    boarding_stage: Pick<RouteStage, 'stage_name'>;
    alighting_stage: Pick<RouteStage, 'stage_name'>;
}

type Section = 'overview' | 'routes' | 'stages' | 'fleet' | 'cards' | 'trips';
type Notice = { kind: 'success' | 'error'; text: string } | null;
interface EditField {
    name: string;
    label: string;
    value: string | number;
    options?: { label: string; value: string | number }[];
}
interface EditRecord {
    endpoint: string;
    title: string;
    fields: EditField[];
}
interface ViewRecord {
    title: string;
    fields: { label: string; value: string }[];
}

const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const sections: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'routes', label: 'Routes', icon: MapPinned },
    { id: 'stages', label: 'Route stages', icon: MapPinned },
    { id: 'fleet', label: 'Jeepneys', icon: BusFront },
    { id: 'cards', label: 'Passenger cards', icon: CreditCard },
    { id: 'trips', label: 'Fare trips', icon: CircleDollarSign },
];

const inputClass = 'mt-1';
const fieldClass = 'block text-sm font-medium';
const secondaryText = 'text-sm text-muted-foreground';

function localDateTime(date: Date): string {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function TransitDashboard({ stats, routes, jeepneys, passengerCards, routeStages, recentTrips }: TransitDashboardProps) {
    const [activeSection, setActiveSection] = useState<Section>('stages');
    const [selectedJeepneyId, setSelectedJeepneyId] = useState('');
    const [selectedCardId, setSelectedCardId] = useState('');
    const [boardingStageId, setBoardingStageId] = useState('');
    const [alightingStageId, setAlightingStageId] = useState('');
    const [distance, setDistance] = useState('');
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<Notice>(null);
    const [editing, setEditing] = useState<EditRecord | null>(null);
    const [viewing, setViewing] = useState<ViewRecord | null>(null);

    useEffect(() => {
        const syncSection = () => {
            const requestedSection = window.location.hash.slice(1);
            if (sections.some((section) => section.id === requestedSection)) {
                setActiveSection(requestedSection as Section);
            } else if (!requestedSection) {
                setActiveSection('stages');
            }
        };

        syncSection();
        window.addEventListener('hashchange', syncSection);
        return () => window.removeEventListener('hashchange', syncSection);
    }, []);

    useEffect(() => {
        if (activeSection === 'stages') {
            document.getElementById('route-stages')?.scrollIntoView({ block: 'start' });
        }
    }, [activeSection]);

    const selectedJeepney = jeepneys.find((jeepney) => String(jeepney.id) === selectedJeepneyId) ?? jeepneys[0];
    const selectedCard = passengerCards.find((card) => String(card.id) === selectedCardId) ?? passengerCards[0];
    const tripStages = useMemo(
        () => routeStages.filter((stage) => Number(stage.route_id) === Number(selectedJeepney?.route_id)),
        [routeStages, selectedJeepney?.route_id],
    );
    const estimatedFare = useMemo(() => {
        const kilometers = Number(distance);
        if (!kilometers || !selectedCard) return null;
        const discount = selectedCard.card_type === 'Regular' ? 1 : 0.8;
        const regularFare = Math.round(kilometers * 10 * 100) / 100;
        const finalFare = Math.round(regularFare * discount * 100) / 100;
        return {
            regularFare,
            discountAmount: Math.round((regularFare - finalFare) * 100) / 100,
            finalFare,
        };
    }, [distance, selectedCard]);

    function openEdit(record: EditRecord) {
        setViewing(null);
        setEditing(record);
    }

    function openView(record: ViewRecord) {
        setEditing(null);
        setViewing(record);
    }

    async function submit(event: FormEvent<HTMLFormElement>, endpoint: string, successMessage: string) {
        event.preventDefault();
        const form = event.currentTarget;
        const payload = Object.fromEntries(new FormData(form).entries());
        setBusy(true);
        setNotice(null);

        try {
            await request(endpoint, 'POST', payload);
            setNotice({ kind: 'success', text: successMessage });
            form.reset();
            if (endpoint === '/api/jeepneys') setSelectedJeepneyId('');
            if (endpoint === '/api/passenger-cards') setSelectedCardId('');
            if (endpoint === '/api/fare-transactions') {
                setBoardingStageId('');
                setAlightingStageId('');
            }
            router.reload({ only: ['stats', 'routes', 'jeepneys', 'passengerCards', 'routeStages', 'recentTrips'] });
        } catch (error) {
            setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'The request could not be completed.' });
        } finally {
            setBusy(false);
        }
    }

    async function remove(endpoint: string, name: string) {
        if (!window.confirm(`Delete ${name}?`)) return;
        setBusy(true);
        setNotice(null);
        try {
            await request(endpoint, 'DELETE');
            setNotice({ kind: 'success', text: `${name} deleted.` });
            router.reload({ only: ['stats', 'routes', 'jeepneys', 'passengerCards', 'routeStages', 'recentTrips'] });
        } catch (error) {
            setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'The request could not be completed.' });
        } finally {
            setBusy(false);
        }
    }

    async function submitEdit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editing) return;
        const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
        setBusy(true);
        setNotice(null);
        try {
            await request(editing.endpoint, 'PUT', payload);
            setNotice({ kind: 'success', text: `${editing.title} updated.` });
            setEditing(null);
            router.reload({ only: ['stats', 'routes', 'jeepneys', 'passengerCards', 'routeStages', 'recentTrips'] });
        } catch (error) {
            setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'The request could not be completed.' });
        } finally {
            setBusy(false);
        }
    }

    const formProps = (endpoint: string, successMessage: string) => ({
        onSubmit: (event: FormEvent<HTMLFormElement>) => submit(event, endpoint, successMessage),
        className: 'grid gap-4',
    });

    return (
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-8">
            {notice && (
                <div role="status" className={`flex items-center gap-2 rounded-md border px-4 py-3 text-sm ${notice.kind === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' : 'border-destructive/30 bg-destructive/10 text-destructive'}`}>
                    {notice.kind === 'success' && <Check aria-hidden="true" className="size-4" />}
                    {notice.text}
                </div>
            )}

            {editing && <EditPanel record={editing} busy={busy} onCancel={() => setEditing(null)} onSubmit={submitEdit} />}
            {viewing && <ViewPanel record={viewing} onClose={() => setViewing(null)} />}

            {activeSection === 'overview' && (
                <>
                    <section aria-label="Transit summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        <Metric label="Trips today" value={stats.tripsToday.toLocaleString()} icon={RouteIcon} />
                        <Metric label="Fare revenue today" value={currency.format(stats.faresToday)} icon={Wallet} />
                        <Metric label="Total fare collected" value={currency.format(stats.totalFareCollected)} icon={CircleDollarSign} />
                        <Metric label="Passenger cards" value={stats.activeCards.toLocaleString()} icon={CreditCard} />
                        <Metric label="Registered jeepneys" value={stats.registeredJeepneys.toLocaleString()} icon={BusFront} />
                    </section>

                    <section className="border-sidebar-border/70 rounded-lg border p-5">
                        <h2 className="font-semibold">Set up your transit network</h2>
                        <p className={`${secondaryText} mt-1`}>Admin setup and RFID fare workflow.</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {sections.slice(1).map(({ id, label, icon: Icon }) => (
                                <Button key={id} type="button" variant="outline" size="sm" onClick={() => setActiveSection(id)}>
                                    <Icon aria-hidden="true" /> {label}
                                </Button>
                            ))}
                        </div>
                        <ol className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                            {[
                                ['1', 'Manage routes', 'Add routes and ordered stops.'],
                                ['2', 'RFID tap-in', 'Identify the card and boarding stop.'],
                                ['3', 'RFID tap-out', 'Record the destination and tap-out time.'],
                                ['4', 'Calculate fare', 'Apply distance and passenger discount.'],
                                ['5', 'Update and report', 'Deduct balance and save the transaction.'],
                            ].map(([step, title, detail]) => (
                                <li key={step} className="rounded-lg border p-4">
                                    <span className="text-primary text-xs font-semibold">STEP {step}</span>
                                    <p className="mt-1 font-medium">{title}</p>
                                    <p className={`mt-1 ${secondaryText}`}>{detail}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <div className="grid gap-8 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
                        <section aria-labelledby="recent-trips-heading" className="min-w-0">
                            <SectionHeading id="recent-trips-heading" title="Recent fare trips" description="Latest completed passenger journeys" />
                            {recentTrips.length ? <TripTable trips={recentTrips.slice(0, 8)} /> : <EmptyState title="No trips recorded yet" detail="Record a fare trip once you have added a route, vehicle, passenger card, and route stops." />}
                        </section>
                        <section aria-labelledby="route-overview-heading">
                            <SectionHeading id="route-overview-heading" title="Route coverage" description="Registered routes, vehicles, and stops" />
                            {routes.length ? <RouteList routes={routes.slice(0, 6)} /> : <EmptyState title="No routes yet" detail="Create the first route and add its stages to get started." />}
                        </section>
                    </div>
                </>
            )}

            {(activeSection === 'routes' || activeSection === 'stages') && (
                <section className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                    <div className="grid gap-6">
                        <FormPanel title="Add a route" description="Create a named service corridor.">
                            <form {...formProps('/api/routes', 'Route added.') }>
                                <Field label="Route code"><Input className={inputClass} name="route_code" placeholder="e.g. CUBAO-MAKATI" required /></Field>
                                <Field label="Route name"><Input className={inputClass} name="route_name" placeholder="e.g. Cubao to Makati" required /></Field>
                                <Button type="submit" disabled={busy}><Plus /> Add route</Button>
                            </form>
                        </FormPanel>
                        <FormPanel title="Add a route stop" description="Stops are ordered along a specific route.">
                            <form {...formProps('/api/route-stages', 'Route stop added.') }>
                                <Field label="Route">
                                    <select className={selectClass} name="route_id" required defaultValue="">
                                        <option value="" disabled>Select route</option>
                                        {routes.map((route) => <option key={route.id} value={route.id}>{route.route_code} · {route.route_name}</option>)}
                                    </select>
                                </Field>
                                <Field label="Stop name"><Input className={inputClass} name="stage_name" placeholder="e.g. Guadalupe" required /></Field>
                                <Field label="Stop order"><Input className={inputClass} name="stage_order" type="number" min="1" step="1" placeholder="1" required /></Field>
                                <Button type="submit" disabled={busy || routes.length === 0}><Plus /> Add stop</Button>
                            </form>
                        </FormPanel>
                    </div>
                    <section>
                        <SectionHeading title="Routes and stops" description={`${routes.length} routes · ${routeStages.length} stops`} />
                        {routes.length ? <>
                            <RouteList routes={routes} onView={(route) => openView({ title: `Route ${route.route_code}`, fields: [
                                { label: 'Route code', value: route.route_code },
                                { label: 'Route name', value: route.route_name },
                                { label: 'Vehicles', value: String(route.jeepneys_count) },
                                { label: 'Stops', value: route.route_stages.map((stage) => `${stage.stage_order}. ${stage.stage_name}`).join(', ') || 'No stops added' },
                            ] })} onEdit={(route) => openEdit({ endpoint: `/api/routes/${route.id}`, title: `Route ${route.route_code}`, fields: [
                                { name: 'route_code', label: 'Route code', value: route.route_code },
                                { name: 'route_name', label: 'Route name', value: route.route_name },
                            ] })} onDelete={(route) => remove(`/api/routes/${route.id}`, `route ${route.route_code}`)} busy={busy} />
                            <div id="route-stages" className="mt-7 scroll-mt-6">
                                <SectionHeading title="Ordered stops" description="Stage order determines valid passenger journeys." />
                                {routeStages.length ? <div className="overflow-x-auto rounded-lg border">
                                    <table className="w-full min-w-[560px] text-left text-sm">
                                        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Route</th><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Stop name</th><th className="w-20 px-2 py-3" /></tr></thead>
                                        <tbody className="divide-y">{routeStages.map((stage) => <tr key={stage.id}>
                                            <td className="px-4 py-3">{stage.route?.route_code}</td>
                                            <td className="px-4 py-3 tabular-nums">{stage.stage_order}</td>
                                            <td className="px-4 py-3 font-medium">{stage.stage_name}</td>
                                            <td className="px-2 py-3"><div className="flex">
                                                <IconAction label={`View stop ${stage.stage_name}`} icon="view" onClick={() => openView({ title: `Stop ${stage.stage_name}`, fields: [
                                                    { label: 'Route', value: stage.route?.route_code ?? 'Unknown route' },
                                                    { label: 'Stop name', value: stage.stage_name },
                                                    { label: 'Stop order', value: String(stage.stage_order) },
                                                ] })} disabled={busy} />
                                                <IconAction label={`Edit stop ${stage.stage_name}`} icon="edit" onClick={() => openEdit({ endpoint: `/api/route-stages/${stage.id}`, title: `Stop ${stage.stage_name}`, fields: [
                                                    { name: 'route_id', label: 'Route', value: stage.route_id, options: routes.map((route) => ({ label: `${route.route_code} · ${route.route_name}`, value: route.id })) },
                                                    { name: 'stage_name', label: 'Stop name', value: stage.stage_name },
                                                    { name: 'stage_order', label: 'Stop order', value: stage.stage_order },
                                                ] })} disabled={busy} />
                                                <IconAction label={`Delete stop ${stage.stage_name}`} onClick={() => remove(`/api/route-stages/${stage.id}`, `stop ${stage.stage_name}`)} disabled={busy} />
                                            </div></td>
                                        </tr>)}</tbody>
                                    </table>
                                </div> : <EmptyState title="No stops defined" detail="Add the first stop using the form on the left." />}
                            </div>
                        </> : <EmptyState title="No routes created" detail="Use the forms to create a route and define its stops." />}
                    </section>
                </section>
            )}

            {activeSection === 'fleet' && (
                <section className="grid items-start gap-8 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.4fr)]">
                    <FormPanel title="Register a jeepney" description="Assign a plate number to one operating route.">
                        <form {...formProps('/api/jeepneys', 'Jeepney registered.') }>
                            <Field label="Plate number"><Input className={inputClass} name="jeepney_plate" placeholder="ABC 1234" required /></Field>
                            <Field label="Assigned route">
                                <select className={selectClass} name="route_id" required defaultValue="">
                                    <option value="" disabled>Select route</option>
                                    {routes.map((route) => <option key={route.id} value={route.id}>{route.route_code} · {route.route_name}</option>)}
                                </select>
                            </Field>
                            <Button type="submit" disabled={busy || routes.length === 0}><Plus /> Register jeepney</Button>
                        </form>
                    </FormPanel>
                    <section>
                        <SectionHeading title="Fleet" description={`${jeepneys.length} registered vehicles`} />
                        {jeepneys.length ? (
                            <div className="overflow-x-auto rounded-lg border">
                                <table className="w-full min-w-[560px] text-left text-sm">
                                    <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Plate</th><th className="px-4 py-3 font-medium">Route</th><th className="px-4 py-3 font-medium">Stops</th><th className="w-12 px-2 py-3" /></tr></thead>
                                    <tbody className="divide-y">
                                        {jeepneys.map((jeepney) => <tr key={jeepney.id}>
                                            <td className="px-4 py-3 font-mono font-medium">{jeepney.jeepney_plate}</td>
                                            <td className="px-4 py-3">{jeepney.route?.route_code ?? 'Unassigned'}</td>
                                            <td className="px-4 py-3 text-muted-foreground">{routeStages.filter((stage) => stage.route_id === jeepney.route_id).length}</td>
                                            <td className="px-2 py-3"><div className="flex">
                                                <IconAction label={`View jeepney ${jeepney.jeepney_plate}`} icon="view" onClick={() => openView({ title: `Jeepney ${jeepney.jeepney_plate}`, fields: [
                                                    { label: 'Plate number', value: jeepney.jeepney_plate },
                                                    { label: 'Route', value: jeepney.route ? `${jeepney.route.route_code} · ${jeepney.route.route_name}` : 'Unassigned' },
                                                    { label: 'Route stops', value: String(routeStages.filter((stage) => stage.route_id === jeepney.route_id).length) },
                                                ] })} disabled={busy} />
                                                <IconAction label={`Edit jeepney ${jeepney.jeepney_plate}`} icon="edit" onClick={() => openEdit({ endpoint: `/api/jeepneys/${jeepney.id}`, title: `Jeepney ${jeepney.jeepney_plate}`, fields: [
                                                    { name: 'jeepney_plate', label: 'Plate number', value: jeepney.jeepney_plate },
                                                    { name: 'route_id', label: 'Assigned route', value: jeepney.route_id, options: routes.map((route) => ({ label: `${route.route_code} · ${route.route_name}`, value: route.id })) },
                                                ] })} disabled={busy} />
                                                <IconAction label={`Delete jeepney ${jeepney.jeepney_plate}`} onClick={() => remove(`/api/jeepneys/${jeepney.id}`, `jeepney ${jeepney.jeepney_plate}`)} disabled={busy} />
                                            </div></td>
                                        </tr>)}
                                    </tbody>
                                </table>
                            </div>
                        ) : <EmptyState title="No jeepneys registered" detail="Create a route first, then register vehicles assigned to it." />}
                    </section>
                </section>
            )}

            {activeSection === 'cards' && (
                <section className="grid items-start gap-8 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.4fr)]">
                    <FormPanel title="Issue a passenger card" description="Set the card type and starting balance.">
                        <form {...formProps('/api/passenger-cards', 'Passenger card issued.') }>
                            <Field label="RFID card number"><Input className={inputClass} name="passenger_card_no" placeholder="JPT-1048" required /></Field>
                            <Field label="Passenger type">
                                <select className={selectClass} name="card_type" defaultValue="Regular" required>
                                    <option>Regular</option><option>Student</option><option>Senior</option>
                                </select>
                            </Field>
                            <Field label="Starting balance (PHP)"><Input className={inputClass} name="card_balance" type="number" min="0" step="0.01" defaultValue="0.00" required /></Field>
                            <Button type="submit" disabled={busy}><Plus /> Issue card</Button>
                        </form>
                    </FormPanel>
                    <section>
                        <SectionHeading title="Passenger cards" description={`${passengerCards.length} cards · balances shown in PHP`} />
                        {passengerCards.length ? (
                            <div className="overflow-x-auto rounded-lg border">
                                <table className="w-full min-w-[560px] text-left text-sm">
                                    <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">RFID number</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 text-right font-medium">Balance</th><th className="w-12 px-2 py-3" /></tr></thead>
                                    <tbody className="divide-y">
                                        {passengerCards.map((card) => <tr key={card.id}>
                                            <td className="px-4 py-3 font-mono font-medium">{card.passenger_card_no}</td>
                                            <td className="px-4 py-3">{card.card_type}</td>
                                            <td className="px-4 py-3 text-right font-medium tabular-nums">{currency.format(Number(card.card_balance))}</td>
                                            <td className="px-2 py-3"><div className="flex">
                                                <IconAction label={`View card ${card.passenger_card_no}`} icon="view" onClick={() => openView({ title: `Card ${card.passenger_card_no}`, fields: [
                                                    { label: 'RFID card number', value: card.passenger_card_no },
                                                    { label: 'Passenger type', value: card.card_type },
                                                    { label: 'Balance', value: currency.format(Number(card.card_balance)) },
                                                ] })} disabled={busy} />
                                                <IconAction label={`Edit card ${card.passenger_card_no}`} icon="edit" onClick={() => openEdit({ endpoint: `/api/passenger-cards/${card.id}`, title: `Card ${card.passenger_card_no}`, fields: [
                                                    { name: 'passenger_card_no', label: 'RFID card number', value: card.passenger_card_no },
                                                    { name: 'card_type', label: 'Passenger type', value: card.card_type, options: ['Regular', 'Student', 'Senior'].map((type) => ({ label: type, value: type })) },
                                                ] })} disabled={busy} />
                                                <IconAction label={`Delete card ${card.passenger_card_no}`} onClick={() => remove(`/api/passenger-cards/${card.id}`, `card ${card.passenger_card_no}`)} disabled={busy} />
                                            </div></td>
                                        </tr>)}
                                    </tbody>
                                </table>
                            </div>
                        ) : <EmptyState title="No passenger cards issued" detail="Issue a card with an initial balance before recording a passenger's trip." />}
                    </section>
                </section>
            )}

            {activeSection === 'trips' && (
                <section className="grid items-start gap-8 xl:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.4fr)]">
                    <FormPanel title="Record a fare trip" description="The fare service checks route order and available balance, then deducts the calculated fare.">
                        <form {...formProps('/api/fare-transactions', 'Fare trip recorded and balance updated.') }>
                            <Field label="Passenger card">
                                <select className={selectClass} name="passenger_card_id" required defaultValue={selectedCardId || String(passengerCards[0]?.id ?? '')} onChange={(event) => setSelectedCardId(event.target.value)}>
                                    <option value="" disabled>Select card</option>
                                    {passengerCards.map((card) => <option key={card.id} value={card.id}>{card.passenger_card_no} · {card.card_type} · {currency.format(Number(card.card_balance))}</option>)}
                                </select>
                            </Field>
                            <Field label="Jeepney">
                                <select className={selectClass} name="jeepney_id" required value={selectedJeepney?.id ?? ''} onChange={(event) => {
                                    setSelectedJeepneyId(event.target.value);
                                    setBoardingStageId('');
                                    setAlightingStageId('');
                                }}>
                                    <option value="" disabled>Select jeepney</option>
                                    {jeepneys.map((jeepney) => <option key={jeepney.id} value={jeepney.id}>{jeepney.jeepney_plate} · {jeepney.route?.route_code}</option>)}
                                </select>
                            </Field>
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Boarding stop">
                                    <select className={selectClass} name="boarding_stage_id" required value={boardingStageId} onChange={(event) => {
                                        setBoardingStageId(event.target.value);
                                        setAlightingStageId('');
                                    }}>
                                        <option value="" disabled>Select stop</option>
                                        {tripStages.map((stage) => <option key={stage.id} value={stage.id}>{stage.stage_order}. {stage.stage_name}</option>)}
                                    </select>
                                </Field>
                                <Field label="Alighting stop">
                                    <select className={selectClass} name="alighting_stage_id" required value={alightingStageId} onChange={(event) => setAlightingStageId(event.target.value)}>
                                        <option value="" disabled>Select stop</option>
                                        {tripStages.map((stage) => <option key={stage.id} value={stage.id}>{stage.stage_order}. {stage.stage_name}</option>)}
                                    </select>
                                </Field>
                            </div>
                            <Field label="Travel distance (km)"><Input className={inputClass} name="distance_km" type="number" min="0.01" step="0.01" value={distance} onChange={(event) => setDistance(event.target.value)} required /></Field>
                            {estimatedFare !== null && (
                                <div className="-mt-1 rounded-md border p-3 text-sm">
                                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1">
                                        <dt className={secondaryText}>Regular fare</dt>
                                        <dd className="text-right font-medium">{currency.format(estimatedFare.regularFare)}</dd>
                                        {selectedCard?.card_type !== 'Regular' && <>
                                            <dt className={secondaryText}>Student/Senior discount (20%)</dt>
                                            <dd className="text-right font-medium text-emerald-700 dark:text-emerald-300">-{currency.format(estimatedFare.discountAmount)}</dd>
                                        </>}
                                        <dt className="font-medium">Final fare</dt>
                                        <dd className="text-right font-semibold">{currency.format(estimatedFare.finalFare)}</dd>
                                        {selectedCard && <><dt className={secondaryText}>Remaining balance</dt><dd className="text-right font-medium">{currency.format(Math.max(0, Number(selectedCard.card_balance) - estimatedFare.finalFare))}</dd></>}
                                    </dl>
                                </div>
                            )}
                            <div className="grid grid-cols-2 gap-3">
                                <Field label="Tap-in time"><Input className={inputClass} name="tapped_in_at" type="datetime-local" defaultValue={localDateTime(new Date())} required /></Field>
                                <Field label="Tap-out time"><Input className={inputClass} name="tapped_out_at" type="datetime-local" defaultValue={localDateTime(new Date(Date.now() + 20 * 60 * 1000))} required /></Field>
                            </div>
                            <Button type="submit" disabled={busy || !passengerCards.length || !jeepneys.length || tripStages.length < 2}><CircleDollarSign /> Calculate fare and record trip</Button>
                            {tripStages.length < 2 && selectedJeepney ? (
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                    <p>The {selectedJeepney.route?.route_code ?? 'selected'} route needs at least two stops before trips can be recorded.</p>
                                    <Button type="button" variant="outline" size="sm" onClick={() => setActiveSection('stages')}>Add route stops</Button>
                                </div>
                            ) : (!routes.length || !jeepneys.length || !passengerCards.length) ? (
                                <p className="text-xs text-muted-foreground">Add a route, a jeepney, and a passenger card before recording a trip.</p>
                            ) : null}
                        </form>
                    </FormPanel>
                    <section>
                        <SectionHeading title="Fare activity" description={`${recentTrips.length} most recent completed trips`} />
                        {recentTrips.length ? <TripTable trips={recentTrips} /> : <EmptyState title="No fare activity yet" detail="Completed passenger trips will appear here with their route, card, and fare details." />}
                    </section>
                </section>
            )}

            <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-sidebar-border/70 pt-4 text-sm text-muted-foreground">
                <span>Project resources</span>
                <nav aria-label="Project resources" className="flex flex-wrap gap-4">
                    <a
                        href="https://github.com/yubiaemelia/emeliayubia"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 hover:text-foreground"
                    >
                        <Github aria-hidden="true" className="size-4" />
                        Repository
                    </a>
                    <a
                        href="https://github.com/yubiaemelia/emeliayubia/blob/main/README.md"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 hover:text-foreground"
                    >
                        <BookOpen aria-hidden="true" className="size-4" />
                        Documentation
                    </a>
                </nav>
            </footer>
        </div>
    );
}

const selectClass = 'mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: typeof LayoutDashboard }) {
    return <article className="border-sidebar-border/70 bg-card flex min-h-32 flex-col justify-between rounded-lg border p-5">
        <div className="flex items-center justify-between gap-3"><span className={secondaryText}>{label}</span><Icon aria-hidden="true" className="size-4 text-primary" /></div>
        <p className="text-3xl font-semibold tabular-nums">{value}</p>
    </article>;
}

function SectionHeading({ id, title, description }: { id?: string; title: string; description: string }) {
    return <div className="mb-4 border-b pb-3"><h2 id={id} className="font-semibold">{title}</h2><p className={`mt-1 ${secondaryText}`}>{description}</p></div>;
}

function FormPanel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
    return <section className="border-sidebar-border/70 rounded-lg border p-5"><h2 className="font-semibold">{title}</h2><p className={`mt-1 mb-5 ${secondaryText}`}>{description}</p>{children}</section>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return <label className={fieldClass}>{label}{children}</label>;
}

function EditPanel({ record, busy, onCancel, onSubmit }: { record: EditRecord; busy: boolean; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
    return <FormPanel title={`Edit ${record.title}`} description="Changes are checked by the server before they are saved.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
            {record.fields.map((field) => <Field key={field.name} label={field.label}>
                {field.options ? <select className={selectClass} name={field.name} defaultValue={field.value} required>
                    {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select> : <Input className={inputClass} name={field.name} defaultValue={field.value} required />}
            </Field>)}
            <div className="flex items-end gap-2 sm:col-span-2"><Button type="submit" disabled={busy}>Save changes</Button><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button></div>
        </form>
    </FormPanel>;
}

function ViewPanel({ record, onClose }: { record: ViewRecord; onClose: () => void }) {
    return <FormPanel title={record.title} description="Record details">
        <dl className="grid gap-4 sm:grid-cols-2">
            {record.fields.map((field) => <div key={field.label}>
                <dt className={secondaryText}>{field.label}</dt>
                <dd className="mt-1 font-medium">{field.value}</dd>
            </div>)}
        </dl>
        <Button className="mt-5" type="button" variant="outline" onClick={onClose}>Close</Button>
    </FormPanel>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
    return <div className="border-sidebar-border/70 rounded-lg border border-dashed px-5 py-10 text-center"><p className="font-medium">{title}</p><p className={`mx-auto mt-1 max-w-md ${secondaryText}`}>{detail}</p></div>;
}

function RouteList({ routes, onView, onEdit, onDelete, busy = false }: { routes: TransitRoute[]; onView?: (route: TransitRoute) => void; onEdit?: (route: TransitRoute) => void; onDelete?: (route: TransitRoute) => void; busy?: boolean }) {
    return <ul className="divide-y rounded-lg border">
        {routes.map((route) => <li key={route.id} className="flex items-start justify-between gap-4 px-4 py-4">
            <div className="min-w-0"><p className="font-medium">{route.route_name}</p><p className="mt-1 font-mono text-xs text-muted-foreground">{route.route_code}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{route.route_stages.length ? route.route_stages.map((stage) => <span key={stage.id} className="rounded border px-2 py-1 text-xs text-muted-foreground">{stage.stage_order}. {stage.stage_name}</span>) : <span className="text-xs text-muted-foreground">No stops added</span>}</div>
            </div>
            <div className="flex shrink-0 items-start gap-3 text-right text-xs text-muted-foreground"><span>{route.jeepneys_count} vehicles<br />{route.route_stages_count} stops</span><div className="flex">{onView && <IconAction label={`View route ${route.route_code}`} icon="view" onClick={() => onView(route)} disabled={busy} />}{onEdit && <IconAction label={`Edit route ${route.route_code}`} icon="edit" onClick={() => onEdit(route)} disabled={busy} />}{onDelete && <IconAction label={`Delete route ${route.route_code}`} onClick={() => onDelete(route)} disabled={busy} />}</div></div>
        </li>)}
    </ul>;
}

function TripTable({ trips }: { trips: FareTrip[] }) {
    return <div className="overflow-x-auto rounded-lg border"><table className="w-full min-w-[740px] text-left text-sm">
        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Journey</th><th className="px-4 py-3 font-medium">Card</th><th className="px-4 py-3 font-medium">Jeepney</th><th className="px-4 py-3 text-right font-medium">Fare</th><th className="px-4 py-3 text-right font-medium">RFID balance</th><th className="px-4 py-3 font-medium">Tap-in / tap-out</th></tr></thead>
        <tbody className="divide-y">{trips.map((trip) => <tr key={trip.id}>
            <td className="px-4 py-3"><p className="font-medium">{trip.boarding_stage.stage_name} to {trip.alighting_stage.stage_name}</p><p className="mt-1 text-xs text-muted-foreground">{trip.distance_km} km</p></td>
            <td className="px-4 py-3 font-mono text-xs">{trip.passenger_card.passenger_card_no}</td>
            <td className="px-4 py-3">{trip.jeepney.jeepney_plate}</td>
            <td className="px-4 py-3 text-right font-medium tabular-nums">{currency.format(Number(trip.calculated_fare))}</td>
            <td className="px-4 py-3 text-right tabular-nums"><p className="font-medium">{currency.format(Number(trip.balance_after))}</p><p className="mt-1 text-xs text-muted-foreground">Before {currency.format(Number(trip.balance_before))}</p></td>
            <td className="px-4 py-3 text-xs text-muted-foreground">
                <p>In: {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(trip.tapped_in_at))}</p>
                <p className="mt-1">Out: {new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(trip.tapped_out_at))}</p>
            </td>
        </tr>)}</tbody>
    </table></div>;
}

function IconAction({ label, onClick, disabled, icon = 'delete' }: { label: string; onClick: () => void; disabled: boolean; icon?: 'view' | 'edit' | 'delete' }) {
    const Icon = icon === 'view' ? Eye : icon === 'edit' ? Pencil : Trash2;
    const action = icon === 'view' ? 'View' : icon === 'edit' ? 'Edit' : 'Delete';
    return <Button type="button" variant="ghost" size="sm" aria-label={label} title={label} disabled={disabled} onClick={onClick}><Icon />{action}</Button>;
}

async function request(endpoint: string, method: 'POST' | 'PUT' | 'DELETE', payload?: Record<string, FormDataEntryValue>) {
    const response = await fetch(endpoint, {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    const text = await response.text();
    const body = text ? JSON.parse(text) as { message?: string; errors?: Record<string, string[]> } : {};
    if (!response.ok) {
        const validationMessage = body.errors ? Object.values(body.errors).flat().join(' ') : undefined;
        throw new Error(validationMessage || body.message || 'The request could not be completed.');
    }
}
