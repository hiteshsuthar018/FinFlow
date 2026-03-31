import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const settingsSchema = z.object({
  salary: z.number().positive().optional(),
  geminiKey: z.string().optional(),
  currency: z.string().optional(),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const settings = await prisma.settings.findUnique({
      where: { userId: session.userId },
    });

    if (!settings) {
      const created = await prisma.settings.create({
        data: { userId: session.userId, salary: 11250 },
      });
      return NextResponse.json({ settings: created });
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Get settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const data = settingsSchema.parse(body);

    const settings = await prisma.settings.upsert({
      where: { userId: session.userId },
      update: {
        ...(data.salary !== undefined && { salary: data.salary }),
        ...(data.geminiKey !== undefined && { geminiKey: data.geminiKey }),
        ...(data.currency !== undefined && { currency: data.currency }),
      },
      create: {
        userId: session.userId,
        salary: data.salary ?? 11250,
        geminiKey: data.geminiKey,
        currency: data.currency ?? "INR",
      },
    });

    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Update settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
