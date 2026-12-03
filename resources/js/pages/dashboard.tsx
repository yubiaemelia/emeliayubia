import TransitDashboard, { type TransitDashboardProps } from '@/components/transit-dashboard';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

export default function Dashboard(props: TransitDashboardProps) {
    return (
        <AppLayout>
            <Head title="Jeepney fare operations" />
            <TransitDashboard {...props} />
        </AppLayout>
    );
}
