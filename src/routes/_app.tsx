import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Building2,
  FileSearch,
  PlusCircle,
  Scale,
  BarChart3,
  Settings,
  Search,
  Bell,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

const nav = [
  { to: "/" as const, label: "Dashboard", icon: LayoutDashboard, exact: true, accent: false },
  { to: "/profiles" as const, label: "Contractor Profiles", icon: Building2, exact: false, accent: false },
  { to: "/reviews" as const, label: "Opportunity Reviews", icon: FileSearch, exact: false, accent: false },
  { to: "/assessments/new" as const, label: "New Assessment", icon: PlusCircle, exact: false, accent: true },
  { to: "/jurisdictions" as const, label: "Jurisdiction Rules", icon: Scale, exact: false, accent: false },
  { to: "/reports" as const, label: "Reports", icon: BarChart3, exact: false, accent: false },
  { to: "/settings" as const, label: "Settings", icon: Settings, exact: false, accent: false },
];

function AppLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
          <div className="grid h-8 w-8 place-items-center rounded-sm bg-accent text-accent-foreground">
            <span className="font-display text-base font-bold">CN</span>
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-semibold text-white">Contract Navigator</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">Bid / No-Bid Intelligence</div>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-3 py-4">
          <div className="px-2 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Workspace
          </div>
          {nav.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-white"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white",
                  item.accent && !active && "text-accent",
                )}
              >
                <Icon className={cn("h-4 w-4", item.accent && !active && "text-accent")} />
                <span>{item.label}</span>
                {item.accent && (
                  <span className="ml-auto rounded-sm bg-accent/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent">
                    New
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <div className="rounded-sm border border-sidebar-border bg-sidebar-accent/40 p-3 text-xs">
            <div className="font-semibold text-white">Altura Federal Solutions</div>
            <div className="mt-0.5 text-white/60">Organization · Pro plan</div>
            <div className="mt-2 flex items-center gap-2 text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-go" />
              All systems operational
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur sm:px-6">
          <div className="lg:hidden">
            <Link to="/" className="font-display text-sm font-bold">CN</Link>
          </div>
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search opportunities, profiles, agencies…"
              className="h-9 w-full rounded-sm border border-border bg-surface-muted pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="hidden items-center gap-1.5 rounded-sm border border-border bg-surface-muted px-2 py-1 text-xs text-muted-foreground sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-go" />
            Decision support · not legal advice
          </div>
          <button className="grid h-9 w-9 place-items-center rounded-sm border border-border bg-surface hover:bg-surface-muted">
            <Bell className="h-4 w-4" />
          </button>
          <button className="flex items-center gap-2 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-sm hover:bg-surface-muted">
            <div className="grid h-6 w-6 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">DO</div>
            <span className="hidden sm:inline">D. Okafor</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </header>

        {/* Mobile nav */}
        <nav className="flex gap-1 overflow-x-auto border-b border-border bg-surface px-3 py-2 lg:hidden">
          {nav.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "whitespace-nowrap rounded-sm px-2.5 py-1.5 text-xs font-medium",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface-muted",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="border-t border-border bg-surface px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>© 2026 Contract Navigator. Structured guidance for bid/no-bid decisions — not legal advice.</span>
            <span className="font-mono">v0.4.2 · build 26.05.12</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
