import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { interviewSessions, questions, tracks } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { generateQuestions } from "@/lib/ai";

const startSessionSchema = z.object({
  trackId: z.string().uuid(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mySessions = await db.query.interviewSessions.findMany({
    where: eq(interviewSessions.userId, session.user.id),
    orderBy: desc(interviewSessions.startedAt),
    with: { track: true },
  });

  return NextResponse.json({ sessions: mySessions });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = startSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const [track] = await db
    .select()
    .from(tracks)
    .where(eq(tracks.id, parsed.data.trackId))
    .limit(1);

  if (!track) {
    return NextResponse.json({ error: "Track not found" }, { status: 404 });
  }

  const [newSession] = await db
    .insert(interviewSessions)
    .values({ userId: session.user.id, trackId: track.id })
    .returning();

  let generated;
  try {
    generated = await generateQuestions({
      trackTitle: track.title,
      role: track.role,
      skills: track.skills ?? [],
      difficulty: track.difficulty,
    });
  } catch (err) {
    // Roll back the session if AI generation fails so we don't leave orphaned empty sessions
    await db
      .delete(interviewSessions)
      .where(eq(interviewSessions.id, newSession.id));
    return NextResponse.json(
      { error: `Failed to generate questions: ${(err as Error).message}` },
      { status: 502 }
    );
  }

  const inserted = await db
    .insert(questions)
    .values(
      generated.map((q, i) => ({
        sessionId: newSession.id,
        type: q.type,
        prompt: q.prompt,
        idealPoints: q.idealPoints,
        order: i,
      }))
    )
    .returning();

  return NextResponse.json(
    { session: newSession, questions: inserted },
    { status: 201 }
  );
}
