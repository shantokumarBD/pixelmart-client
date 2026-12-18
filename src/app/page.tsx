import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { clientEnv } from "@/lib/env";

interface HealthResponse {
  success: boolean;
  message: string;
  data?: {
    status: string;
    environment: string;
  };
}

async function getServerHealth(): Promise<string> {
  try {
    const res = await fetch(`${clientEnv.NEXT_PUBLIC_API_URL}/api/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return `Server error (${res.status})`;
    }

    const json = (await res.json()) as HealthResponse;
    if (!json.success) {
      return json.message;
    }

    return `${json.message} (${json.data?.status ?? "ok"})`;
  } catch {
    return "Server unreachable";
  }
}

async function HealthStatus() {
  const healthStatus = await getServerHealth();
  return <span className="font-medium text-foreground">{healthStatus}</span>;
}

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight">PixelMart</h1>
      <p className="text-sm text-muted-foreground">
        Backend Health:{" "}
        <Suspense fallback={<span>Checking...</span>}>
          <HealthStatus />
        </Suspense>
      </p>
      <Button type="button">Explore Products (Coming Soon)</Button>
    </main>
  );
}