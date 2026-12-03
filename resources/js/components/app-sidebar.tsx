import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { BusFront, CircleDollarSign, CreditCard, LayoutGrid, MapPinned, Milestone } from 'lucide-react';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        url: '/dashboard#overview',
        icon: LayoutGrid,
    },
    { title: 'Routes', url: '/dashboard#routes', icon: MapPinned },
    { title: 'Route Stages', url: '/dashboard', icon: Milestone },
    { title: 'Jeepneys', url: '/dashboard#fleet', icon: BusFront },
    { title: 'Passenger Cards', url: '/dashboard#cards', icon: CreditCard },
    { title: 'Fare Transactions', url: '/dashboard#trips', icon: CircleDollarSign },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
