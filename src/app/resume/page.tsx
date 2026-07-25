"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, FileText } from "lucide-react";

type Feedback = {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  atsScore: number;
};

export default function ResumeReviewPage() {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleSubmit() {
    if (resumeText.trim().length < 50) {
      toast.error("Paste your full resume text (at least 50 characters)");
      return;
    }
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/resume-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, targetRole: targetRole || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to review resume");
        return;
      }
      setFeedback(data.review.feedback);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl px-4 py-10">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="h-5 w-5 text-indigo-600" />
          <h1 className="text-2xl font-bold text-slate-900">AI Resume Review</h1>
        </div>
        <p className="text-slate-500 mb-8">
          Paste your resume text and get structured, specific feedback from Claude.
        </p>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Your resume</CardTitle>
              <CardDescription>Paste as plain text</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="role">Target role (optional)</Label>
                <Input
                  id="role"
                  placeholder="e.g. Software Developer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="resume">Resume text</Label>
                <Textarea
                  id="resume"
                  rows={16}
                  placeholder="Paste your resume content here…"
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>
              <Button onClick={handleSubmit} disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
                  </>
                ) : (
                  "Get AI feedback"
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feedback</CardTitle>
              <CardDescription>
                {feedback ? "Here's what Claude found" : "Submit your resume to see feedback"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {feedback ? (
                <div className="space-y-5">
                  <div className="text-center rounded-lg bg-indigo-50 py-4">
                    <p className="text-3xl font-bold text-indigo-600">{feedback.atsScore}/100</p>
                    <p className="text-sm text-slate-500">ATS readiness score</p>
                  </div>
                  <p className="text-sm text-slate-700">{feedback.summary}</p>
                  <div>
                    <h3 className="font-semibold text-emerald-700 mb-1.5 text-sm">Strengths</h3>
                    <ul className="space-y-1 text-sm text-slate-600 list-disc list-inside">
                      {feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-amber-700 mb-1.5 text-sm">Weaknesses</h3>
                    <ul className="space-y-1 text-sm text-slate-600 list-disc list-inside">
                      {feedback.weaknesses.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-indigo-700 mb-1.5 text-sm">Suggestions</h3>
                    <ul className="space-y-1 text-sm text-slate-600 list-disc list-inside">
                      {feedback.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-sm text-slate-400">
                  No feedback yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
