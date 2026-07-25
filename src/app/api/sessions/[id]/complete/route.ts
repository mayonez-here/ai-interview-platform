import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { interviewSessions, questions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { summarizeSession } from "@/lib/ai";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const interviewSession = await db.query.interviewSessions.findFirst({
    where: eq(interviewSessions.id, id),
    with: { track: true },
  });

  if (!interviewSession) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  if (interviewSession.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sessionQuestions = await db.query.questions.findMany({
    where: eq(questions.sessionId, id),
    orderBy: asc(questions.order),
    with: { answers: true },
  });

  const answered = sessionQuestions.filter((q) => q.answers.length > 0);
  if (answered.length === 0) {
    return NextResponse.json(
      { error: "Cannot complete a session with no answered questions" },
      { status: 400 }
    );
  }

  const summary = await summarizeSession({
    trackTitle: interviewSession.track.title,
    results: answered.map((q) => ({
      question: q.prompt,
      score: q.answers[0].score ?? 0,
      feedback: q.answers[0].feedback ?? "",
    })),
  });

  const [updated] = await db
    .update(interviewSessions)
    .set({
      status: "COMPLETED",
      overallScore: summary.overallScore,
      strengths: summary.strengths,
      improvements: summary.improvements,
      completedAt: new Date(),
    })
    .where(eq(interviewSessions.id, id))
    .returning();

  return NextResponse.json({ session: updated });
}
