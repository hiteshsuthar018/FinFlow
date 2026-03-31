import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/app-layout";
import SettingsClient from "@/components/settings/settings-client";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppLayout>
      <SettingsClient />
    </AppLayout>
  );
}
