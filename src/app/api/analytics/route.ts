import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { interviewSessions, tracks, users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [totals] = await db
    .select({
      totalStudents: sql<number>`count(distinct case when ${users.role} = 'STUDENT' then ${users.id} end)`,
    })
    .from(users);

  const [sessionTotals] = await db
    .select({
      totalSessions: sql<number>`count(*)`,
      completedSessions: sql<number>`count(*) filter (where ${interviewSessions.status} = 'COMPLETED')`,
      avgScore: sql<number>`avg(${interviewSessions.overallScore}) filter (where ${interviewSessions.overallScore} is not null)`,
    })
    .from(interviewSessions);

  const scoresByTrack = await db
    .select({
      trackId: tracks.id,
      trackTitle: tracks.title,
      avgScore: sql<number>`avg(${interviewSessions.overallScore})`,
      attempts: sql<number>`count(${interviewSessions.id})`,
    })
    .from(tracks)
    .leftJoin(interviewSessions, eq(interviewSessions.trackId, tracks.id))
    .groupBy(tracks.id, tracks.title);

  const recentSessions = await db.query.interviewSessions.findMany({
    orderBy: (s, { desc }) => desc(s.startedAt),
    limit: 10,
    with: { track: true, user: true },
  });

  return NextResponse.json({
    totalStudents: Number(totals?.totalStudents ?? 0),
    totalSessions: Number(sessionTotals?.totalSessions ?? 0),
    completedSessions: Number(sessionTotals?.completedSessions ?? 0),
    avgScore: sessionTotals?.avgScore ? Number(sessionTotals.avgScore) : null,
    scoresByTrack: scoresByTrack.map((t) => ({
      ...t,
      avgScore: t.avgScore ? Number(t.avgScore) : null,
      attempts: Number(t.attempts),
    })),
    recentSessions,
  });
}
