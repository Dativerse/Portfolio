import { site } from "@/data/site";

export default function Footer() {
  // Evaluated at build time — the year updates on each deploy.
  const year = new Date().getFullYear();

  return (
    <footer className="container-page">
      <div className="flex flex-col gap-2 border-t border-line py-8 text-[11px] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">
          © {year} {site.brand} by {site.name}
        </p>
        <p className="flex items-center gap-2 font-mono text-muted">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
          </span>
          status: {site.status}
        </p>
      </div>
    </footer>
  );
}
