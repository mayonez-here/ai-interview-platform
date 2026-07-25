import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bot, BarChart3, FileText, Target, Zap, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "AI-generated questions",
    desc: "Claude generates coding, behavioral, system design, and conceptual questions tailored to your target role and difficulty.",
  },
  {
    icon: Target,
    title: "Instant, rubric-based evaluation",
    desc: "Every answer is scored against ideal-answer criteria with specific, actionable feedback — not generic praise.",
  },
  {
    icon: FileText,
    title: "AI resume feedback",
    desc: "Get an ATS-readiness score, strengths, weaknesses, and concrete suggestions for your target role.",
  },
  {
    icon: BarChart3,
    title: "Admin analytics dashboard",
    desc: "Track completion rates, average scores by track, and student progress across every interview track.",
  },
  {
    icon: Zap,
    title: "Custom interview tracks",
    desc: "Admins define tracks per role and skill set — Frontend, Backend, Data, DevOps, and more.",
  },
  {
    icon: ShieldCheck,
    title: "Secure auth & role-based access",
    desc: "Credential-based auth with hashed passwords and strict student/admin authorization on every route.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-full">
      <Navbar />

      <section className="mx-auto max-w-5xl px-4 pt-20 pb-16 text-center">
        <span className="inline-block rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium px-3 py-1 mb-6">
          Powered by Claude
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900">
          Ace your next technical interview
          <br />
          <span className="text-indigo-600">with an AI interviewer</span>
        </h1>
        <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
          Practice real interview questions, get instant rubric-based scoring, and
          polish your resume — all powered by Claude, with an admin dashboard for
          tracking cohort performance.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/signup">
            <Button size="lg">Start practicing free</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">Log in</Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f) => (
          <Card key={f.title}>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center mb-2">
                <f.icon className="h-5 w-5 text-indigo-600" />
              </div>
              <CardTitle>{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{f.desc}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        Built with Next.js, TypeScript, Drizzle ORM, PostgreSQL, NextAuth, and the Anthropic API.
      </footer>
    </div>
  );
}
