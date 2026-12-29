"use client";

import { Button } from "@ghub/ui/components/button";
import DocesDeVozinha, { type DocesDeVozinhaHandle } from "@ghub/game";
import { Maximize, Minimize } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { clearSession, getSession, type Session } from "@/lib/session";

const GAME_SCREEN_ID = "jogo-screen";

export default function GameScreen() {
  const router = useRouter();
  const gameRef = useRef<DocesDeVozinhaHandle>(null);
  const [session, setSessionState] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [gameReady, setGameReady] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const current = getSession();
    if (!current) {
      router.replace("/");
      return;
    }

    setSessionState(current);
    setChecked(true);
  }, [router]);

  useEffect(() => {
    function syncFullscreen() {
      setIsFullscreen(document.fullscreenElement?.id === GAME_SCREEN_ID);
    }

    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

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
    <main
      id={GAME_SCREEN_ID}
      className="relative h-svh w-screen overflow-hidden bg-[#231f20]"
    >
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <span className="rounded-none bg-black/50 px-2 py-1 text-xs text-white">
          {session.username}
        </span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!gameReady}
          onClick={() => {
            void gameRef.current?.setFullscreen(!isFullscreen).catch(() => undefined);
          }}
        >
          {isFullscreen ? <Minimize /> : <Maximize />}
          {isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={handleLogout}>
          Sair
        </Button>
      </div>
      <DocesDeVozinha
        ref={gameRef}
        className="h-full w-full"
        style={{ minHeight: "100%" }}
        fullscreenTargetId={GAME_SCREEN_ID}
        onReadyChange={setGameReady}
      />
    </main>
  );
}
