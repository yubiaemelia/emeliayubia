import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function NavMain({ items = [] }: { items: NavItem[] }) {
    const page = usePage();
    const [currentUrl, setCurrentUrl] = useState(page.url);

    useEffect(() => {
        const syncUrl = () => setCurrentUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`);
        syncUrl();
        window.addEventListener('hashchange', syncUrl);
        window.addEventListener('popstate', syncUrl);
        return () => {
            window.removeEventListener('hashchange', syncUrl);
            window.removeEventListener('popstate', syncUrl);
        };
    }, []);

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={item.url === currentUrl || item.url === page.url}>
                            <a href={item.url}>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </a>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
