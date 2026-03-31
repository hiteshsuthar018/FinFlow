import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/app-layout";
import AIInsightsClient from "@/components/ai/ai-insights-client";

export default async function AIPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppLayout>
      <AIInsightsClient />
    </AppLayout>
  );
}
