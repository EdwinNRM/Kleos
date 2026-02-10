"use client";

import { profile } from "@/content/profile";
import { Presence } from "@/content/types";

interface BlocoPresencaProps {
  data?: Presence;
  avatar?: string | null;
}

export function BlocoPresenca({ data, avatar }: BlocoPresencaProps) {
  const presence = data || profile.presence;
  
  // Imagem final: avatar do rascunho (upload atual) ou imagem padrão do profile.ts
  const finalAvatar = avatar || "/avatar.jpg";

  return (
    <section className="pt-24 pb-16 md:pt-32 md:pb-24">
      <div className="reading-container">
        <span className="text-label mb-12 block">Presença</span>
        
        <div className="flex flex-col md:flex-row md:items-start gap-10 md:gap-16">
          {/* Avatar Editorial com Placeholder */}
          <div className="flex-shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-divider overflow-hidden grayscale contrast-[1.1] border border-divider">
              <img 
                src={finalAvatar} 
                alt={presence.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback para placeholder neutro se a imagem falhar
                  e.currentTarget.src = "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y";
                }}
              />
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
