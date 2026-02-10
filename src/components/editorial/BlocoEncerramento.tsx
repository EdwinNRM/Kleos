import { profile } from "@/content/profile";
import { Closing } from "@/content/types";

export function BlocoEncerramento({ data }: { data?: Closing }) {
  const closing = data || profile.closing;
  return (
    <footer className="py-24 md:py-32 bg-ink text-paper selection:bg-paper selection:text-ink">
      <div className="reading-container">
        <span className="text-label text-paper/40 mb-10 block">Intenção</span>
        <p className="text-narrativa mb-12 md:mb-16 leading-relaxed">
          {closing.text}
        </p>
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          {closing.links.linkedin && (
            <a href={closing.links.linkedin} className="text-[10px] uppercase tracking-widest text-paper/70 hover:text-paper transition-colors">
              LinkedIn
            </a>
          )}
          {closing.links.github && (
            <a href={closing.links.github} className="text-[10px] uppercase tracking-widest text-paper/70 hover:text-paper transition-colors">
              GitHub
            </a>
          )}
          {closing.links.email && (
            <a href={`mailto:${closing.links.email}`} className="text-[10px] uppercase tracking-widest text-paper/70 hover:text-paper transition-colors">
              Email
            </a>
          )}
        </div>
        <div className="mt-24 pt-10 border-t border-paper/5">
          <p className="text-[9px] uppercase tracking-[0.3em] text-paper/30 font-bold">
            Kleos — Portfolio Técnico Profissional
          </p>
        </div>
      </div>
    </footer>
  );
}
