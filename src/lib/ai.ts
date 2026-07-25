import { generateJSON } from "./anthropic";

export type GeneratedQuestion = {
  type: "CODING" | "BEHAVIORAL" | "SYSTEM_DESIGN" | "CONCEPTUAL";
  prompt: string;
  idealPoints: string[];
};

/**
 * Generates a balanced set of interview questions for a track.
 */
export async function generateQuestions(params: {
  trackTitle: string;
  role: string;
  skills: string[];
  difficulty: "EASY" | "MEDIUM" | "HARD";
  count?: number;
}): Promise<GeneratedQuestion[]> {
  const count = params.count ?? 6;

  return generateJSON<GeneratedQuestion[]>({
    system: `You are an expert technical interviewer designing an interview question set.
Return ONLY valid JSON — an array of question objects. No markdown, no preamble, no explanation.
Each object must have: "type" (one of CODING, BEHAVIORAL, SYSTEM_DESIGN, CONCEPTUAL), "prompt" (string), "idealPoints" (array of 3-5 short strings describing what a strong answer should cover).
Mix question types realistically for the role. Calibrate depth to the requested difficulty.`,
    prompt: `Generate ${count} interview questions for:
Track: ${params.trackTitle}
Role: ${params.role}
Key skills to probe: ${params.skills.join(", ") || "general software engineering"}
Difficulty: ${params.difficulty}

Return a JSON array of exactly ${count} question objects as described.`,
    maxTokens: 2500,
  });
}

export type AnswerEvaluation = {
  score: number; // 0-100
  feedback: string;
  rubric: { criterion: string; score: number; note: string }[];
};

/**
 * Evaluates a single answer against the ideal points for its question.
 */
export async function evaluateAnswer(params: {
  questionPrompt: string;
  questionType: string;
  idealPoints: string[];
  answer: string;
}): Promise<AnswerEvaluation> {
  return generateJSON<AnswerEvaluation>({
    system: `You are a strict but fair technical interviewer grading a candidate's answer.
Return ONLY valid JSON with this shape: { "score": number (0-100), "feedback": string (2-4 sentences, direct and specific), "rubric": [{ "criterion": string, "score": number (0-100), "note": string }] }.
Build the rubric from the ideal points provided — one rubric entry per ideal point.
Be honest: vague, incorrect, or incomplete answers should score low. Do not inflate scores.`,
    prompt: `Question (${params.questionType}): ${params.questionPrompt}

Ideal points a strong answer should cover:
${params.idealPoints.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Candidate's answer:
"""
${params.answer}
"""

Evaluate and return the JSON object described.`,
    maxTokens: 1200,
  });
}

export type SessionSummary = {
  overallScore: number;
  strengths: string[];
  improvements: string[];
};

/**
 * Summarizes an entire completed session across all answered questions.
 */
export async function summarizeSession(params: {
  trackTitle: string;
  results: { question: string; score: number; feedback: string }[];
}): Promise<SessionSummary> {
  return generateJSON<SessionSummary>({
    system: `You are an interview coach producing a final session summary.
Return ONLY valid JSON: { "overallScore": number (0-100, weighted average is fine), "strengths": string[] (2-4 items), "improvements": string[] (2-4 items) }.
Be specific and actionable, referencing patterns across answers rather than restating each one.`,
    prompt: `Track: ${params.trackTitle}

Per-question results:
${params.results.map((r, i) => `${i + 1}. [Score ${r.score}] ${r.question}\n   Feedback: ${r.feedback}`).join("\n")}

Return the summary JSON object.`,
    maxTokens: 1000,
  });
}

export type ResumeFeedback = {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  atsScore: number;
};

/**
 * Produces structured resume feedback, optionally targeted at a role.
 */
export async function reviewResume(params: {
  resumeText: string;
  targetRole?: string;
}): Promise<ResumeFeedback> {
  return generateJSON<ResumeFeedback>({
    system: `You are a technical recruiter and resume coach.
Return ONLY valid JSON: { "summary": string, "strengths": string[], "weaknesses": string[], "suggestions": string[], "atsScore": number (0-100, estimate of how well an ATS would parse and rank this resume) }.
Be specific — cite concrete phrases or gaps from the resume rather than generic advice.`,
    prompt: `${params.targetRole ? `Target role: ${params.targetRole}\n\n` : ""}Resume text:
"""
${params.resumeText}
"""

Return the feedback JSON object.`,
    maxTokens: 1500,
  });
}
