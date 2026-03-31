import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/app-layout";
import ExpensesClient from "@/components/expenses/expenses-client";

export default async function ExpensesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppLayout>
      <ExpensesClient />
    </AppLayout>
  );
}
