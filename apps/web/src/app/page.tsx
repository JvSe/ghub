import LoginForm from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4">
      <div className="grid w-full max-w-sm gap-6">
        <div className="grid gap-1 text-center">
          <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
            Mundo dos Doces
          </p>
          <h1 className="text-2xl font-medium">ghub</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
