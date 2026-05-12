import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell, Field } from "./login";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password — Contract Navigator" }] }),
  component: () => (
    <AuthShell title="Reset your password" subtitle="We'll send a reset link to your work email.">
      <Field label="Work email" type="email" placeholder="you@company.com" />
      <Link to="/login" className="block w-full rounded-sm bg-primary py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90">Send reset link</Link>
      <div className="rounded-sm border border-go/30 bg-go-soft px-3 py-2 text-xs text-go">If an account exists, instructions will arrive within a few minutes.</div>
      <div className="text-center text-xs text-muted-foreground"><Link to="/login" className="text-primary hover:underline">Back to sign in</Link></div>
    </AuthShell>
  ),
});
