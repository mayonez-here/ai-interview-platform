"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="border-b border-[#e6e2d4] bg-[#f7f4ec]/90 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg text-[#1b1a17]">
          <Sparkles className="h-5 w-5 text-[#c98f1f]" />
          PrepAI
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {status === "authenticated" ? (
            <>
              {session.user.role === "ADMIN" ? (
                <Link href="/admin" className="text-[#4a4740] hover:text-[#1b1a17]">
                  Admin
                </Link>
              ) : (
                <>
                  <Link href="/dashboard" className="text-[#4a4740] hover:text-[#1b1a17]">
                    Dashboard
                  </Link>
                  <Link href="/resume" className="text-[#4a4740] hover:text-[#1b1a17]">
                    Resume Review
                  </Link>
                </>
              )}
              <span className="text-[#d8d4c6]">|</span>
              <span className="text-[#6b6860]">{session.user.name}</span>
              <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
                Sign out
              </Button>
            </>
          ) : status === "loading" ? (
            <div className="h-8 w-24 rounded bg-[#f0ede3] animate-pulse" />
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
