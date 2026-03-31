import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function DELETE() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await prisma.$transaction([
      prisma.expense.deleteMany({ where: { userId: session.userId } }),
      prisma.income.deleteMany({ where: { userId: session.userId } }),
    ]);

    return NextResponse.json({ success: true, message: "All data cleared" });
  } catch (error) {
    console.error("Reset data error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
