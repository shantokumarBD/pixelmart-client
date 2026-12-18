export default function GlobalLoading() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      <p className="text-sm text-muted-foreground">Loading PixelMart...</p>
    </main>
  );
}