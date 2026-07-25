import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { resumeReviews } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { reviewResume } from "@/lib/ai";

const reviewSchema = z.object({
  resumeText: z.string().min(50).max(20000),
  targetRole: z.string().max(150).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const reviews = await db
    .select()
    .from(resumeReviews)
    .where(eq(resumeReviews.userId, session.user.id))
    .orderBy(desc(resumeReviews.createdAt));

  return NextResponse.json({ reviews });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const feedback = await reviewResume(parsed.data);

  const [review] = await db
    .insert(resumeReviews)
    .values({
      userId: session.user.id,
      resumeText: parsed.data.resumeText,
      targetRole: parsed.data.targetRole,
      feedback,
    })
    .returning();

  return NextResponse.json({ review }, { status: 201 });
}
