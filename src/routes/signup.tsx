import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell, Field } from "./login";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create account — Contract Navigator" }] }),
  component: () => (
    <AuthShell title="Create your workspace" subtitle="Start screening opportunities in minutes.">
      <Field label="Full name" placeholder="Jane Contractor" />
      <Field label="Work email" type="email" placeholder="you@company.com" />
      <Field label="Organization" placeholder="Acme Federal Services" />
      <Field label="Password" type="password" placeholder="••••••••" />
      <Link to="/" className="block w-full rounded-sm bg-primary py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90">Create account</Link>
      <div className="text-center text-xs text-muted-foreground">Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link></div>
    </AuthShell>
  ),
});
