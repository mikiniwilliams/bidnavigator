import { createFileRoute } from "@tanstack/react-router";
import { ProfileEditor, emptyForm } from "@/components/profile-editor";

export const Route = createFileRoute("/_app/profiles/new")({
  head: () => ({ meta: [{ title: "New profile — Contract Navigator" }] }),
  component: NewProfile,
});

function NewProfile() {
  const initial = emptyForm(`p-${Math.random().toString(36).slice(2, 8)}`);
  return <ProfileEditor initial={initial} mode="create" />;
}
