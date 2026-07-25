"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Plus } from "lucide-react";

type Analytics = {
  totalStudents: number;
  totalSessions: number;
  completedSessions: number;
  avgScore: number | null;
  scoresByTrack: { trackId: string; trackTitle: string; avgScore: number | null; attempts: number }[];
  recentSessions: {
    id: string;
    status: string;
    overallScore: number | null;
    startedAt: string;
    track: { title: string };
    user: { name: string };
  }[];
};

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    role: "",
    skills: "",
    difficulty: "MEDIUM" as "EASY" | "MEDIUM" | "HARD",
  });

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && session.user.role !== "ADMIN") router.push("/dashboard");
  }, [status, session, router]);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/analytics");
      if (res.ok) setAnalytics(await res.json());
      setLoading(false);
    }
    if (status === "authenticated" && session?.user.role === "ADMIN") load();
  }, [status, session]);

  async function createTrack(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(JSON.stringify(data.error));
        return;
      }
      toast.success("Track created");
      setForm({ title: "", description: "", role: "", skills: "", difficulty: "MEDIUM" });
    } catch {
      toast.error("Failed to create track");
    } finally {
      setCreating(false);
    }
  }

  if (status !== "authenticated" || loading || !analytics) {
    return (
      <div className="flex flex-col min-h-full">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 space-y-10">
        <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>

        <div className="grid sm:grid-cols-4 gap-4">
          <StatCard label="Students" value={analytics.totalStudents} />
          <StatCard label="Total sessions" value={analytics.totalSessions} />
          <StatCard label="Completed" value={analytics.completedSessions} />
          <StatCard
            label="Avg. score"
            value={analytics.avgScore != null ? Math.round(analytics.avgScore) : "—"}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Average score by track</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.scoresByTrack}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="trackTitle" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="avgScore" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-indigo-600" />
                <CardTitle>Add interview track</CardTitle>
              </div>
              <CardDescription>Claude will generate questions from these details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={createTrack} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="role">Role</Label>
                  <Input
                    id="role"
                    required
                    placeholder="e.g. Software Developer"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="skills">Skills (comma-separated)</Label>
                  <Input
                    id="skills"
                    placeholder="React, Node.js, SQL"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <select
                    id="difficulty"
                    className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    value={form.difficulty}
                    onChange={(e) =>
                      setForm({ ...form, difficulty: e.target.value as "EASY" | "MEDIUM" | "HARD" })
                    }
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
                <Button type="submit" disabled={creating} className="w-full">
                  {creating ? "Creating…" : "Create track"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent sessions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {analytics.recentSessions.length === 0 ? (
                <p className="text-sm text-slate-500">No sessions yet.</p>
              ) : (
                analytics.recentSessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{s.user.name}</p>
                      <p className="text-xs text-slate-500">{s.track.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {s.overallScore != null && (
                        <span className="font-semibold text-indigo-600">
                          {Math.round(s.overallScore)}
                        </span>
                      )}
                      <Badge variant={s.status === "COMPLETED" ? "success" : "warning"}>
                        {s.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-3xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500 mt-1">{label}</p>
      </CardContent>
    </Card>
  );
}
