"use client";

import { Button } from "@ghub/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ghub/ui/components/card";
import { Input } from "@ghub/ui/components/input";
import { Label } from "@ghub/ui/components/label";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { getSession, isDefaultLogin, setSession } from "@/lib/session";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getSession()) {
      router.replace("/jogo");
    }
  }, [router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Preencha usuário e senha para entrar.");
      return;
    }

    if (!isDefaultLogin(trimmedUsername, password)) {
      setError("Usuário ou senha inválidos.");
      return;
    }

    setSession({ username: trimmedUsername });
    router.push("/jogo");
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-lg">Entrar</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="username">Usuário</Label>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="seu usuário"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="sua senha"
            />
          </div>
          {error ? <p className="text-destructive">{error}</p> : null}
          <Button type="submit" size="lg" className="w-full">
            Entrar no jogo
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
