import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const settings = await prisma.settings.findUnique({
      where: { userId: session.userId },
    });

    const apiKey = settings?.geminiKey;
    if (!apiKey) {
      return NextResponse.json(
        { error: "No API key configured. Please add your Gemini API key in Settings." },
        { status: 400 }
      );
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const expenses = await prisma.expense.findMany({
      where: {
        userId: session.userId,
        date: { gte: startOfMonth },
      },
    });

    const salary = settings.salary;
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const remaining = salary - totalExpenses;

    const categoryTotals: Record<string, number> = {};
    for (const e of expenses) {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    }

    const prompt = `You are a smart personal finance advisor for an Indian user.

User's financial data for this month:
- Monthly Income (Stipend): ₹${salary}
- Total Expenses: ₹${totalExpenses}
- Remaining Balance: ₹${remaining}
- Savings Rate: ${salary > 0 ? Math.round(((salary - totalExpenses) / salary) * 100) : 0}%

Expenses by category:
${Object.entries(categoryTotals)
  .map(([cat, amt]) => `- ${cat}: ₹${amt} (${salary > 0 ? Math.round((amt / salary) * 100) : 0}% of income)`)
  .join("\n")}

Number of transactions: ${expenses.length}

Please provide a JSON response with EXACTLY this structure (no markdown, just raw JSON):
{
  "insights": [
    {
      "type": "warning|success|tip|info",
      "title": "Short title",
      "message": "Detailed actionable message in 1-2 sentences"
    }
  ],
  "budgetPlan": {
    "needs": { "amount": number, "percentage": number, "items": ["string"] },
    "wants": { "amount": number, "percentage": number, "items": ["string"] },
    "savings": { "amount": number, "percentage": number, "items": ["string"] }
  },
  "monthlyPlan": "A 2-3 sentence personalized monthly financial plan",
  "savingsPotential": number,
  "healthScore": number
}

Rules:
- healthScore: 0-100 based on spending habits
- savingsPotential: realistic amount in INR they could save this month
- Give 4-6 insights
- Be specific with Indian context (mention ₹ amounts)
- Be encouraging but honest about overspending`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1500 },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      if (response.status === 400 || response.status === 403) {
        return NextResponse.json(
          { error: "Invalid or expired API key. Please update in Settings." },
          { status: 400 }
        );
      }
      throw new Error(`Gemini API error: ${err}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    let parsed;
    try {
      const cleaned = text.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        insights: [
          {
            type: "info",
            title: "AI Analysis",
            message: text.slice(0, 200),
          },
        ],
        budgetPlan: {
          needs: { amount: Math.round(salary * 0.5), percentage: 50, items: ["Food", "Bills"] },
          wants: { amount: Math.round(salary * 0.3), percentage: 30, items: ["Entertainment", "Travel"] },
          savings: { amount: Math.round(salary * 0.2), percentage: 20, items: ["Emergency fund"] },
        },
        monthlyPlan: "Focus on tracking your expenses and staying within budget.",
        savingsPotential: Math.max(0, remaining),
        healthScore: remaining > 0 ? 70 : 40,
      };
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("AI insights error:", error);
    return NextResponse.json({ error: "Failed to generate insights" }, { status: 500 });
  }
}
