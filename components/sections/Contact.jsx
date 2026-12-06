import { contact, site } from "@/data/site";
import Button from "@/components/ui/Button";
import BookCallButton from "@/components/ui/BookCallButton";

export default function Contact() {
  return (
    <section id="contact" className="container-page pt-4 pb-10">
      <div className="rounded-2xl border border-accent/80 bg-bg px-6 py-10 sm:px-10 sm:py-12">
        <h2 className="max-w-[16em] font-display text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[3rem]">
          {contact.lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>
        <div className="mt-8 flex flex-wrap gap-3">
          <BookCallButton />
          <Button href={site.linkedin} variant="ghost">
            LinkedIn
          </Button>
        </div>
      </div>
    </section>
  );
}
