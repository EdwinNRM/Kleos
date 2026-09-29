"use client";

import { profile } from "@/content/profile";
import { Presence } from "@/content/types";

interface BlocoPresencaProps {
  data?: Presence;
  avatar?: string | null;
}

export function BlocoPresenca({ data, avatar }: BlocoPresencaProps) {
  const presence = data || profile.presence;
  
  const initials = presence.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <section className="pt-24 pb-16 md:pt-32 md:pb-24">
      <div className="reading-container">
        <span className="text-label mb-12 block">Presença</span>
        
        <div className="flex flex-col md:flex-row md:items-start gap-10 md:gap-16">
          <div className="flex-shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-divider overflow-hidden grayscale contrast-[1.1] border border-divider flex items-center justify-center">
              {avatar ? <img src={avatar} alt={presence.name} className="w-full h-full object-cover" /> : <span aria-label={`Iniciais de ${presence.name}`} className="font-sans text-lg text-ink">{initials}</span>}
            </div>
          </div>

          <div className="space-y-6">
            <h1 className="text-presenca">
              {presence.name}
            </h1>
            <p className="text-narrativa text-ink-subtle italic max-w-[540px]">
              {presence.intention}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
