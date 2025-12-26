import { useAuth } from '@/contexts/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  Car,
  FileText,
  FileCheck,
  Ship,
  ClipboardList,
  FileOutput,
  FileSearch,
  Shield,
  Receipt,
  BarChart3,
  Users,
  History,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';

const menuItems = {
  pi_creator: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Pro-forma Invoice', url: '/proforma-invoice', icon: FileText },
    { title: 'My Transactions', url: '/transactions', icon: ClipboardList },
  ],
  audit: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'LC Check', url: '/lc-check', icon: FileCheck },
    { title: 'Booking', url: '/booking', icon: Ship },
    { title: 'Vehicle Register', url: '/vehicle-register', icon: Car },
    { title: 'SI Generation', url: '/si-generation', icon: FileOutput },
    { title: 'BL Check', url: '/bl-check', icon: FileSearch },
    { title: 'BV Check', url: '/bv-check', icon: FileSearch },
    { title: 'Insurance Check', url: '/insurance-check', icon: Shield },
    { title: 'Commercial Invoice', url: '/commercial-invoice', icon: Receipt },
    { title: 'Bencer', url: '/bencer', icon: FileText },
    { title: 'My Transactions', url: '/transactions', icon: ClipboardList },
  ],
  admin: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Analytics', url: '/analytics', icon: BarChart3 },
    { title: 'User Management', url: '/users', icon: Users },
    { title: 'Audit Trail', url: '/audit-trail', icon: History },
    { title: 'All Transactions', url: '/transactions', icon: ClipboardList },
  ],
};

import { useProcess } from '@/contexts/ProcessContext';

const PROCESS_URL_MAP: Record<string, string> = {
  lc_check: '/lc-check',
  booking: '/booking',
  bl_check: '/bl-check',
  bencer: '/bencer',
  pi: '/pi',
  vehicle_register: '/vehicle-register',
  si_generation: '/si-generation',
  bv_check: '/bv-check',
  insurance_check: '/insurance-check',
  commercial_invoice: '/commercial-invoice', // Added based on Sidebar item
};

const PROCESS_ORDER = [
  'pi',
  'lc_check',
  'booking',
  'vehicle_register',
  'si_generation',
  'bl_check',
  'bv_check',
  'insurance_check',
  'commercial_invoice',
  'bencer',
];

export function AppSidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const { activeProcess } = useProcess();

  if (!user) return null;

  const items = menuItems[user.role] || [];

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="p-2 rounded-lg">
            <img src="/logopap.png" alt="Logo" className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-bold text-sidebar-foreground">PAP-AutoTrading</h1>
            <p className="text-xs text-muted-foreground capitalize">{user.role} Portal</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isAudit = user.role === 'audit';
                const isDashboard = item.title === 'Dashboard';

                // Find the process key for this item URL
                const itemProcessKey = Object.keys(PROCESS_URL_MAP).find(key => PROCESS_URL_MAP[key] === item.url);

                // Calculate indices
                const activeIndex = activeProcess ? PROCESS_ORDER.indexOf(activeProcess) : -1;
                const itemIndex = itemProcessKey ? PROCESS_ORDER.indexOf(itemProcessKey) : -1;

                // Allow if:
                // 1. Not an audit user (admin/sale can see everything)
                // 2. It's the dashboard
                // 3. We have an active process AND this item is part of the sequence AND it's <= active step
                const isProcessUnlocked = activeIndex !== -1 && itemIndex !== -1 && itemIndex <= activeIndex;

                // 4. It's 'My Transactions'
                const isTransactions = item.title === 'My Transactions';

                const isAllowed = !isAudit || isDashboard || isTransactions || isProcessUnlocked;
                const isDisabled = !isAllowed;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname === item.url}
                      className={isDisabled ? 'pointer-events-none opacity-50' : ''}
                    >
                      <Link to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-sidebar-accent flex items-center justify-center">
            <span className="text-sm font-medium text-sidebar-accent-foreground">
              {user.name.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-sidebar-foreground">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={logout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
