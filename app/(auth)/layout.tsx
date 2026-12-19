


export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Homie</h1>
          <p className="text-sm text-muted-foreground">
            Your crib. Your crew.
          </p>
        </div>
        {children}
      </div>
    </main>
  );
}

