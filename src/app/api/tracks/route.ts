import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { tracks } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

const trackSchema = z.object({
  title: z.string().min(3).max(150),
  description: z.string().max(2000).optional(),
  role: z.string().min(2).max(150),
  skills: z.array(z.string()).default([]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("MEDIUM"),
});

export async function GET() {
  const allTracks = await db
    .select()
    .from(tracks)
    .where(eq(tracks.isActive, true))
    .orderBy(desc(tracks.createdAt));

  return NextResponse.json({ tracks: allTracks });
}

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = trackSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const [track] = await db
    .insert(tracks)
    .values({ ...parsed.data, createdById: session.user.id })
    .returning();

  return NextResponse.json({ track }, { status: 201 });
}
