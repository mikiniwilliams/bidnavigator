import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — Contract Navigator" }] }),
  component: () => <AuthShell title="Sign in" subtitle="Access your bid/no-bid workspace.">
    <Field label="Work email" type="email" placeholder="you@company.com" />
    <Field label="Password" type="password" placeholder="••••••••" />
    <div className="flex items-center justify-between text-xs">
      <label className="flex items-center gap-1.5"><input type="checkbox" className="rounded-sm" /> Remember me</label>
      <Link to="/forgot-password" className="text-primary hover:underline">Forgot password?</Link>
    </div>
    <Link to="/" className="block w-full rounded-sm bg-primary py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90">Sign in</Link>
    <div className="text-center text-xs text-muted-foreground">New here? <Link to="/signup" className="text-primary hover:underline">Create an account</Link></div>
  </AuthShell>,
});

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-sm bg-accent text-accent-foreground"><span className="font-display font-bold">CN</span></div>
          <div><div className="font-display font-semibold text-white">Contract Navigator</div><div className="text-[10px] uppercase tracking-[0.18em] text-white/50">Bid / No-Bid Intelligence</div></div>
        </div>
        <div className="max-w-md">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">Decision support, not guesswork</div>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-white">Score every federal and state opportunity against your real capabilities — before you spend a B&P dollar.</h2>
          <p className="mt-4 text-sm text-white/70">Jurisdiction-aware screening for Federal, OH, NY, MD, DC, and VA. Transparent scoring. Evidence-backed recommendations.</p>
        </div>
        <div className="text-xs text-white/50">© 2026 Contract Navigator · Not legal advice</div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-5">
          <div><h1 className="font-display text-2xl font-semibold">{title}</h1><p className="mt-1 text-sm text-muted-foreground">{subtitle}</p></div>
          <div className="space-y-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Field({ label, type = "text", placeholder }: { label: string; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      <input type={type} placeholder={placeholder} className="h-10 w-full rounded-sm border border-border bg-surface px-3 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring" />
    </label>
  );
}
