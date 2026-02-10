import { profile } from "@/content/profile";
import { Vision } from "@/content/types";

export function BlocoVisao({ data }: { data?: Vision }) {
  const vision = data || profile.vision;
  return (
    <section className="py-20 md:py-28 border-t border-divider">
      <div className="reading-container">
        <span className="text-label mb-10 block">Visão</span>
        <h2 className="text-2xl md:text-4xl font-serif mb-8 leading-tight font-medium">
          {vision.title}
        </h2>
        <p className="text-narrativa text-ink-subtle leading-relaxed">
          {vision.body}
        </p>
      </div>
    </section>
  );
}
