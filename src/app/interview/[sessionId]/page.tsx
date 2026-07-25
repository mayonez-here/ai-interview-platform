"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, ArrowRight, PartyPopper } from "lucide-react";

type Answer = {
  id: string;
  content: string;
  score: number | null;
  feedback: string | null;
  rubric: { criterion: string; score: number; note: string }[] | null;
};

type Question = {
  id: string;
  type: string;
  prompt: string;
  order: number;
  answers: Answer[];
};

type SessionDetail = {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  overallScore: number | null;
  strengths: string[] | null;
  improvements: string[] | null;
  track: { title: string };
};

export default function InterviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();

  const [session, setSession] = useState<SessionDetail | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/sessions/${sessionId}`);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to load session");
      return;
    }
    setSession(data.session);
    setQuestions(data.questions);
    const firstUnanswered = data.questions.findIndex((q: Question) => q.answers.length === 0);
    setActiveIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    // load() is async; its setState calls run after the initial render, not
    // synchronously within the effect body, so this doesn't cause cascading renders.
    // eslint-disable-next-line
    load();
  }, [load]);

  const activeQuestion = questions[activeIndex];
  const allAnswered = questions.length > 0 && questions.every((q) => q.answers.length > 0);

  async function submitAnswer() {
    if (!activeQuestion || !draft.trim()) {
      toast.error("Write an answer before submitting");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: activeQuestion.id, content: draft }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to submit answer");
        return;
      }
      setDraft("");
      await load();
    } catch {
      toast.error("Something went wrong evaluating your answer");
    } finally {
      setSubmitting(false);
    }
  }

  async function completeSession() {
    setCompleting(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/complete`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to complete session");
        return;
      }
      toast.success("Session complete!");
      await load();
    } catch {
      toast.error("Something went wrong completing the session");
    } finally {
      setCompleting(false);
    }
  }

  if (loading || !session) {
    return (
      <div className="flex flex-col min-h-full">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      </div>
    );
  }

  if (session.status === "COMPLETED") {
    return (
      <div className="flex flex-col min-h-full">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 py-10">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <PartyPopper className="h-5 w-5 text-indigo-600" />
                <CardTitle>{session.track.title} — Results</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-5xl font-bold text-indigo-600">
                  {Math.round(session.overallScore ?? 0)}
                  <span className="text-xl text-slate-400">/100</span>
                </p>
                <p className="text-slate-500 mt-1">Overall score</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-emerald-700 mb-2">Strengths</h3>
                  <ul className="space-y-1 text-sm text-slate-600 list-disc list-inside">
                    {session.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-amber-700 mb-2">Areas to improve</h3>
                  <ul className="space-y-1 text-sm text-slate-600 list-disc list-inside">
                    {session.improvements?.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-200">
                <h3 className="font-semibold text-slate-900">Question breakdown</h3>
                {questions.map((q, i) => (
                  <div key={q.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary">{q.type.replace("_", " ")}</Badge>
                      <span className="text-sm font-semibold text-indigo-600">
                        {q.answers[0]?.score != null ? Math.round(q.answers[0].score) : "—"}/100
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      {i + 1}. {q.prompt}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">{q.answers[0]?.feedback}</p>
                  </div>
                ))}
              </div>

              <Button className="w-full" onClick={() => router.push("/dashboard")}>
                Back to dashboard
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-slate-900">{session.track.title}</h1>
          <span className="text-sm text-slate-500">
            Question {activeIndex + 1} of {questions.length}
          </span>
        </div>

        <div className="flex gap-1.5 mb-6">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setActiveIndex(i)}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                q.answers.length > 0
                  ? "bg-emerald-500"
                  : i === activeIndex
                  ? "bg-indigo-500"
                  : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {activeQuestion && (
          <Card>
            <CardHeader>
              <Badge variant="secondary" className="w-fit mb-1">
                {activeQuestion.type.replace("_", " ")}
              </Badge>
              <CardTitle className="text-base font-medium leading-relaxed">
                {activeQuestion.prompt}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activeQuestion.answers.length > 0 ? (
                <div className="space-y-4">
                  <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-wrap">
                    {activeQuestion.answers[0].content}
                  </div>
                  <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-indigo-700">
                        <CheckCircle2 className="h-4 w-4" /> AI Feedback
                      </span>
                      <span className="text-sm font-bold text-indigo-700">
                        {Math.round(activeQuestion.answers[0].score ?? 0)}/100
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{activeQuestion.answers[0].feedback}</p>
                  </div>
                  {activeIndex < questions.length - 1 && (
                    <Button onClick={() => setActiveIndex(activeIndex + 1)} className="w-full">
                      Next question <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <Textarea
                    rows={8}
                    placeholder="Type your answer here…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <Button onClick={submitAnswer} disabled={submitting} className="w-full">
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Claude is evaluating…
                      </>
                    ) : (
                      "Submit answer"
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {allAnswered && (
          <Button
            className="w-full mt-6"
            variant="secondary"
            onClick={completeSession}
            disabled={completing}
          >
            {completing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating summary…
              </>
            ) : (
              "Finish & see results"
            )}
          </Button>
        )}
      </main>
    </div>
  );
}
