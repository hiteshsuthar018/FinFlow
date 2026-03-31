import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get("month"); // YYYY-MM
    const now = new Date();
    const year = monthParam
      ? parseInt(monthParam.split("-")[0])
      : now.getFullYear();
    const month = monthParam
      ? parseInt(monthParam.split("-")[1])
      : now.getMonth() + 1;

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 1);

    const [expenses, settings] = await Promise.all([
      prisma.expense.findMany({
        where: {
          userId: session.userId,
          date: { gte: startOfMonth, lt: endOfMonth },
        },
        orderBy: { date: "desc" },
      }),
      prisma.settings.findUnique({ where: { userId: session.userId } }),
    ]);

    const salary = settings?.salary ?? 11250;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const remaining = salary - totalExpenses;

    // Category breakdown
    const categoryMap = new Map<string, { amount: number; count: number }>();
    for (const expense of expenses) {
      const existing = categoryMap.get(expense.category) || { amount: 0, count: 0 };
      categoryMap.set(expense.category, {
        amount: existing.amount + expense.amount,
        count: existing.count + 1,
      });
    }

    const categoryBreakdown = Array.from(categoryMap.entries()).map(
      ([category, data]) => ({
        category,
        amount: data.amount,
        count: data.count,
        percentage:
          totalExpenses > 0
            ? Math.round((data.amount / totalExpenses) * 100)
            : 0,
      })
    );

    // Monthly trend (last 6 months)
    const trendPromises = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(year, month - 1 - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      return prisma.expense
        .aggregate({
          where: { userId: session.userId, date: { gte: start, lt: end } },
          _sum: { amount: true },
        })
        .then((res) => ({
          month: start.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
          expenses: res._sum.amount ?? 0,
          income: salary,
        }));
    });

    const monthlyTrend = (await Promise.all(trendPromises)).reverse();

    return NextResponse.json({
      totalIncome: salary,
      totalExpenses,
      remaining,
      expenses,
      categoryBreakdown,
      monthlyTrend,
      settings: settings || { salary: 11250, geminiKey: null, currency: "INR" },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
