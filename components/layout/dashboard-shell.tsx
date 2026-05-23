"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Bot,
  ChartNoAxesCombined,
  ChevronDown,
  Handshake,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  PackageSearch,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { clearSession, getStoredUser } from "@/features/auth/auth-storage";
import { cn } from "@/lib/utils";

const dashboardNavigationItems = [
  {
    label: "Sales",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Revenue and order activity",
  },
  {
    label: "CRM",
    href: "/dashboard/crm",
    icon: Handshake,
    description: "Pipeline and relationship health",
  },
  {
    label: "Inventory / ERP",
    href: "/dashboard/inventory-erp",
    icon: PackageSearch,
    description: "Stock, purchasing, and fulfillment",
  },
  {
    label: "AI Workflow Automation",
    href: "/dashboard/ai-workflow-automation",
    icon: Bot,
    description: "Automations, runs, and exception handling",
  },
  {
    label: "Helpdesk / Support",
    href: "/dashboard/helpdesk-support",
    icon: LifeBuoy,
    description: "Tickets, SLA, and customer support load",
  },
  {
    label: "Analytics / BI",
    href: "/dashboard/analytics-bi",
    icon: ChartNoAxesCombined,
    description: "Business KPIs and insight trends",
  },
];

const systemNavigationItems = [
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    description: "Configuration and account controls",
  },
];

const navigationItems = [...dashboardNavigationItems, ...systemNavigationItems];

type DashboardShellProps = {
  children: React.ReactNode;
};

type NavigationItem = (typeof navigationItems)[number];

export function DashboardShell({ children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const user = getStoredUser();
  const accountName = user?.displayName ?? "Admin";
  const accountSubtitle = getAccountSubtitle(accountName, user?.role);
  const activeNavigationItem =
    navigationItems.find((item) => isActivePath(pathname, item.href)) ??
    navigationItems[0];

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-card lg:flex lg:flex-col">
        <div className="p-3 border-b">
          <Button variant="ghost" className="w-full justify-between gap-2 h-9 px-3">
            <div className="flex items-center gap-2">
              <div className="flex size-5 items-center justify-center rounded bg-primary text-primary-foreground text-xs font-semibold">
                DB
              </div>
              <span className="text-sm font-medium">DBMBLC Labs</span>
            </div>
            <ChevronDown className="size-3 text-muted-foreground" />
          </Button>
        </div>
        <nav className="flex flex-1 flex-col gap-5 p-3">
          <NavigationGroup
            items={dashboardNavigationItems}
            label="Dashboards"
            pathname={pathname}
          />
          <NavigationGroup
            items={systemNavigationItems}
            label="System"
            pathname={pathname}
          />
        </nav>
      </aside>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-card z-50 lg:hidden border-r overflow-y-auto">
            <div className="flex h-16 items-center justify-between px-6 border-b">
              <p className="text-sm font-bold">Menu</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X className="size-5" />
              </Button>
            </div>
            <Separator />
            <nav className="flex flex-col gap-5 p-4">
              <NavigationGroup
                items={dashboardNavigationItems}
                label="Dashboards"
                onNavigate={() => setMobileMenuOpen(false)}
                pathname={pathname}
              />
              <NavigationGroup
                items={systemNavigationItems}
                label="System"
                onNavigate={() => setMobileMenuOpen(false)}
                pathname={pathname}
              />
            </nav>
            <Separator />
            <div className="p-4 space-y-1">
              <Button variant="ghost" className="w-full justify-start h-8 text-sm">
                <User className="size-4 mr-2" />
                Profile
              </Button>
              <Button variant="ghost" className="w-full justify-start h-8 text-sm">
                <Settings className="size-4 mr-2" />
                Settings
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start h-8 text-sm"
                onClick={handleLogout}
              >
                <LogOut className="size-4 mr-2" />
                Log out
              </Button>
            </div>
          </div>
        </>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-3 md:px-6">
          <div className="flex items-center gap-3 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden shrink-0"
            >
              <Menu className="size-5" />
            </Button>
            <div className="hidden min-w-0 sm:block">
              <p className="text-sm font-medium leading-none">
                {activeNavigationItem.label}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {activeNavigationItem.description}
              </p>
            </div>
            <div className="hidden md:flex relative max-w-sm w-full ml-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9 h-9 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label="Notifications" className="hidden sm:flex relative">
              <Bell className="size-4" />
              <span className="absolute top-1 right-1 size-2 bg-primary rounded-full" />
            </Button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-none">
                {accountName}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {accountSubtitle}
              </p>
            </div>
            <Avatar className="size-8 sm:size-9">
              <AvatarFallback>
                {getInitials(accountName)}
              </AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Log out"
              onClick={handleLogout}
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-3 sm:p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

function NavigationGroup({
  items,
  label,
  onNavigate,
  pathname,
}: {
  items: NavigationItem[];
  label: string;
  onNavigate?: () => void;
  pathname: string;
}) {
  return (
    <div className="space-y-1.5">
      <p className="px-3 text-xs font-medium uppercase text-muted-foreground">
        {label}
      </p>
      <div className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              buttonVariants({
                variant: isActivePath(pathname, item.href) ? "secondary" : "ghost",
              }),
              "w-full justify-start gap-3"
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function getAccountSubtitle(displayName: string, role?: string) {
  if (!role) {
    return "Signed in";
  }

  if (displayName.toLowerCase().includes(role.toLowerCase())) {
    return "Signed in";
  }

  return role;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
