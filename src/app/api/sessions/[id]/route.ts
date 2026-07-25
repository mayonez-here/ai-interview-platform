import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { interviewSessions, questions } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET(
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

  if (
    interviewSession.userId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sessionQuestions = await db.query.questions.findMany({
    where: eq(questions.sessionId, id),
    orderBy: asc(questions.order),
    with: { answers: true },
  });

  return NextResponse.json({ session: interviewSession, questions: sessionQuestions });
}
