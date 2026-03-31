import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Category } from "@prisma/client";
import { z } from "zod";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  amount: z.number().positive().optional(),
  category: z.enum(["FOOD", "TRAVEL", "BILLS", "ENTERTAINMENT", "OTHERS"]).optional(),
  description: z.string().min(1).max(200).optional(),
  date: z.string().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const expense = await prisma.expense.findFirst({
      where: { id: params.id, userId: session.userId },
    });
    if (!expense) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await request.json();
    const data = updateSchema.parse(body);

    const updated = await prisma.expense.update({
      where: { id: params.id },
      data: {
        ...(data.amount !== undefined && { amount: data.amount }),
        ...(data.category !== undefined && { category: data.category as Category }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.date !== undefined && { date: new Date(data.date) }),
      },
    });

    return NextResponse.json({ expense: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Update expense error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const expense = await prisma.expense.findFirst({
      where: { id: params.id, userId: session.userId },
    });
    if (!expense) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.expense.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete expense error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
