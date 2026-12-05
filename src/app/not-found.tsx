export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 text-center">
      <h2 className="text-4xl font-bold mb-4">Page Not Found</h2>
      <p className="text-neutral mb-8">Could not find requested resource</p>
      <a href="/" className="px-6 py-3 bg-accent text-foreground rounded-md font-medium">
        Return Home
      </a>
    </main>
  );
}
