import { profile } from "@/content/profile";
import { Artifact } from "@/content/types";

export function BlocoArtefatos({ data }: { data?: Artifact[] }) {
  const artifacts = data || profile.artifacts;
  return (
    <section className="py-20 md:py-28 border-t border-divider">
      <div className="reading-container">
        <span className="text-label mb-16 block">Artefatos Selecionados</span>
        <div className="space-y-32">
          {artifacts.map((item, index) => (
            <article key={index} className="space-y-8">
              <header className="flex justify-between items-baseline border-b border-divider pb-4">
                <h3 className="text-xl md:text-2xl font-serif font-medium">{item.title}</h3>
                <span className="text-label opacity-60">{item.year}</span>
              </header>
              
              <div className="grid grid-cols-1 gap-8">
                <div className="space-y-6">
                  <div>
                    <span className="text-label text-ink-faint block mb-2">Tensão</span>
                    <p className="text-base md:text-lg font-serif text-ink-subtle leading-relaxed italic">
                      {item.tension}
                    </p>
                  </div>
                  <div>
                    <span className="text-label text-ink-faint block mb-2">Decisão</span>
                    <p className="text-base md:text-lg font-serif text-ink leading-relaxed">
                      {item.decision}
                    </p>
                  </div>
                  <div>
                    <span className="text-label text-ink-faint block mb-2">Prova</span>
                    <p className="text-base md:text-lg font-serif text-ink leading-relaxed font-medium">
                      {item.proof}
                    </p>
                  </div>
                </div>

                {/* Imagem como Evidência: Opcional e Secundária */}
                {item.image && (
                  <div className="mt-4">
                    <img 
                      src={item.image} 
                      alt={`Evidência: ${item.title}`}
                      className="w-full h-auto grayscale contrast-[1.1] brightness-[0.95] border border-divider"
                    />
                    <p className="text-[10px] uppercase tracking-widest text-ink-faint mt-3 text-right">
                      Evidência Técnica — {item.year}
                    </p>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
