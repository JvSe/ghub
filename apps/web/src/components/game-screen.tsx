"use client";

import { Button } from "@ghub/ui/components/button";
import DocesDeVozinha from "@ghub/game";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { clearSession, getSession, type Session } from "@/lib/session";

export default function GameScreen() {
  const router = useRouter();
  const [session, setSessionState] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const current = getSession();
    if (!current) {
      router.replace("/");
      return;
    }

    setSessionState(current);
    setChecked(true);
  }, [router]);

  function handleLogout() {
    clearSession();
    router.replace("/");
  }

  if (!checked || !session) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-[#231f20] text-sm text-[#fff4d6]">
        Carregando...
      </main>
    );
  }

  return (
    <main className="relative h-svh w-screen overflow-hidden bg-[#231f20]">
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <span className="rounded-none bg-black/50 px-2 py-1 text-xs text-white">
          {session.username}
        </span>
        <Button type="button" variant="secondary" size="sm" onClick={handleLogout}>
          Sair
        </Button>
      </div>
      <DocesDeVozinha className="h-full w-full" style={{ minHeight: "100%" }} />
    </main>
  );
}
