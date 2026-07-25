"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Clock, CheckCircle2 } from "lucide-react";

type Track = {
  id: string;
  title: string;
  description: string | null;
  role: string;
  skills: string[];
  difficulty: "EASY" | "MEDIUM" | "HARD";
};

type SessionRow = {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  overallScore: number | null;
  startedAt: string;
  track: Track;
};

const difficultyColor: Record<string, "default" | "warning" | "destructive"> = {
  EASY: "default",
  MEDIUM: "warning",
  HARD: "destructive",
};

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [mySessions, setMySessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingTrackId, setStartingTrackId] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    async function load() {
      try {
        const [tracksRes, sessionsRes] = await Promise.all([
          fetch("/api/tracks"),
          fetch("/api/sessions"),
        ]);
        const tracksData = await tracksRes.json();
        const sessionsData = await sessionsRes.json();
        setTracks(tracksData.tracks ?? []);
        setMySessions(sessionsData.sessions ?? []);
      } catch {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    if (status === "authenticated") load();
  }, [status]);

  async function startInterview(trackId: string) {
    setStartingTrackId(trackId);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to start interview");
        return;
      }
      router.push(`/interview/${data.session.id}`);
    } catch {
      toast.error("Something went wrong starting the interview");
    } finally {
      setStartingTrackId(null);
    }
  }

  if (status !== "authenticated" || loading) {
    return (
      <div className="flex flex-col min-h-full">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#a3711a]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 space-y-12">
        <div>
          <h1 className="text-2xl font-bold text-[#1b1a17]">Interview tracks</h1>
          <p className="text-[#8a877e] mt-1">
            Pick a track — Gemini will generate a fresh set of questions for you.
          </p>

          {tracks.length === 0 ? (
            <p className="mt-6 text-sm text-[#8a877e]">
              No tracks available yet. Ask an admin to create one.
            </p>
          ) : (
            <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {tracks.map((t) => (
                <Card key={t.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{t.title}</CardTitle>
                      <Badge variant={difficultyColor[t.difficulty]}>{t.difficulty}</Badge>
                    </div>
                    <CardDescription>{t.role}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-[#6b6860]">{t.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {t.skills.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className="w-full"
                      onClick={() => startInterview(t.id)}
                      disabled={startingTrackId === t.id}
                    >
                      {startingTrackId === t.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Generating questions…
                        </>
                      ) : (
                        "Start interview"
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold text-[#1b1a17]">Your sessions</h2>
          {mySessions.length === 0 ? (
            <p className="mt-4 text-sm text-[#8a877e]">No sessions yet — start one above.</p>
          ) : (
            <div className="mt-4 space-y-2">
              {mySessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => router.push(`/interview/${s.id}`)}
                  className="w-full flex items-center justify-between rounded-lg border border-[#e6e2d4] bg-white px-4 py-3 text-left hover:border-[#f2b441]/40 hover:shadow-sm transition"
                >
                  <div>
                    <p className="font-medium text-[#1b1a17]">{s.track.title}</p>
                    <p className="text-xs text-[#8a877e]">
                      {new Date(s.startedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.overallScore != null && (
                      <span className="text-sm font-semibold text-[#a3711a]">
                        {Math.round(s.overallScore)}/100
                      </span>
                    )}
                    {s.status === "COMPLETED" ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
                      </Badge>
                    ) : (
                      <Badge variant="warning">
                        <Clock className="h-3 w-3 mr-1" /> In progress
                      </Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
