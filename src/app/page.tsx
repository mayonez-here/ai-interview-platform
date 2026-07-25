import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bot, BarChart3, FileText, Target, Zap, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "AI-generated questions",
    desc: "Claude writes coding, behavioral, system design, and conceptual questions tailored to your target role and difficulty.",
  },
  {
    icon: Target,
    title: "Rubric-based evaluation",
    desc: "Every answer is scored against ideal-answer criteria with specific, actionable feedback — not generic praise.",
  },
  {
    icon: FileText,
    title: "AI resume feedback",
    desc: "Get an ATS-readiness score, strengths, weaknesses, and concrete suggestions for your target role.",
  },
  {
    icon: BarChart3,
    title: "Admin analytics",
    desc: "Track completion rates, average scores by track, and student progress across every interview track.",
  },
  {
    icon: Zap,
    title: "Custom interview tracks",
    desc: "Admins define tracks per role and skill set — Frontend, Backend, Data, DevOps, and more.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    desc: "Credential auth with hashed passwords and strict student/admin authorization on every route.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-full">
      {/* ---------- Stage hero ---------- */}
      <div className="relative overflow-hidden stage-spotlight">
        <div className="grain" />
        <div className="spotlight-beam animate-beam" />

        <header className="relative z-10 mx-auto max-w-6xl px-4 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-xl text-[#f7f4ec]">
            <Sparkles className="h-5 w-5 text-[#f2b441]" />
            PrepAI
          </Link>
          <nav className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="outline-invert" size="sm">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get started</Button>
            </Link>
          </nav>
        </header>

        <section className="relative z-10 mx-auto max-w-4xl px-4 pt-20 pb-28 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2b441]/30 bg-[#f2b441]/10 text-[#f2b441] text-xs font-semibold tracking-wide px-3 py-1 mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f2b441] live-dot" />
            POWERED BY CLAUDE
          </span>
          <h1 className="font-display text-5xl sm:text-6xl leading-[1.05] text-[#f7f4ec]">
            Step into the spotlight
            <br />
            <span className="text-spotlight-gradient italic">before</span> the real interview does
          </h1>
          <p className="mt-7 text-lg text-[#b9b6ad] max-w-xl mx-auto leading-relaxed">
            Practice with an AI interviewer that asks real questions, scores your
            answers against a rubric, and tells you exactly what to fix — before
            you&apos;re on the spot for real.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Link href="/signup">
              <Button size="lg">Start practicing free</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline-invert">Log in</Button>
            </Link>
          </div>

          <div className="mt-16 mx-auto max-w-md card-on-ink rounded-2xl p-5 text-left animate-fade-up">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono-tight text-xs text-[#7a7873] uppercase tracking-widest">
                Live evaluation
              </span>
              <span className="font-mono-tight text-xs text-[#f2b441]">Session #04</span>
            </div>
            <p className="text-sm text-[#d9d6cb] leading-relaxed">
              &ldquo;Explain how you&apos;d design a rate limiter for a public API.&rdquo;
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-[#262b38] pt-4">
              <span className="text-xs text-[#7a7873]">Rubric match</span>
              <span className="font-mono-tight text-lg text-[#f2b441] font-semibold">86/100</span>
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Features on paper ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-24 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f) => (
          <Card key={f.title}>
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-[#fbe8bf] flex items-center justify-center mb-2">
                <f.icon className="h-5 w-5 text-[#7a5c22]" />
              </div>
              <CardTitle>{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{f.desc}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>

      <footer className="border-t border-[#e6e2d4] py-8 text-center text-sm text-[#8a877e]">
        Built with Next.js, TypeScript, Drizzle ORM, PostgreSQL, NextAuth, and the Anthropic API.
      </footer>
    </div>
  );
}
