import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { answers, questions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { evaluateAnswer } from "@/lib/ai";

const submitAnswerSchema = z.object({
  questionId: z.string().uuid(),
  content: z.string().min(1).max(10000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = submitAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const question = await db.query.questions.findFirst({
    where: eq(questions.id, parsed.data.questionId),
    with: { session: true },
  });

  if (!question) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }
  if (question.session.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const evaluation = await evaluateAnswer({
    questionPrompt: question.prompt,
    questionType: question.type,
    idealPoints: question.idealPoints ?? [],
    answer: parsed.data.content,
  });

  const [answer] = await db
    .insert(answers)
    .values({
      questionId: question.id,
      content: parsed.data.content,
      score: evaluation.score,
      feedback: evaluation.feedback,
      rubric: evaluation.rubric,
    })
    .returning();

  return NextResponse.json({ answer }, { status: 201 });
}
