import { nav, site } from "@/data/site";
import { LogoMark } from "@/components/ui/Icons";
import BookCallButton from "@/components/ui/BookCallButton";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-transparent bg-bg/80 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <nav aria-label="Main" className="container-page flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2 text-fg" aria-label={`${site.brand} home`}>
          <LogoMark size={18} className="text-accent" />
          <span className="font-display text-[14px] font-bold tracking-[0.06em] uppercase">{site.brand}</span>
        </a>

        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-6 sm:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-[13px] text-fg-2 transition-colors hover:text-fg">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <BookCallButton size="sm" popoverAlign="end" />
        </div>
      </nav>
    </header>
  );
}
