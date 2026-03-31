import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/app-layout";
import DashboardClient from "@/components/dashboard/dashboard-client";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppLayout>
      <DashboardClient />
    </AppLayout>
  );
}
