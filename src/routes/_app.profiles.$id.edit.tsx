import { createFileRoute } from "@tanstack/react-router";
import { getProfile, getProfileExtended } from "@/data/seed";
import { ProfileEditor, emptyForm } from "@/components/profile-editor";

export const Route = createFileRoute("/_app/profiles/$id/edit")({
  head: () => ({ meta: [{ title: "Edit profile — Contract Navigator" }] }),
  notFoundComponent: () => (
    <div className="p-10 text-center text-sm text-muted-foreground">Profile not found.</div>
  ),
  component: EditProfile,
});

function EditProfile() {
  const { id } = Route.useParams();
  const base = getProfile(id);
  const ext = getProfileExtended(id);
  if (!base) {
    return <div className="p-10 text-center text-sm text-muted-foreground">Profile not found.</div>;
  }
  const initial = ext ? { base, ext } : emptyForm(base.id);
  if (!ext) initial.base = base;
  return <ProfileEditor initial={initial} mode="edit" />;
}
