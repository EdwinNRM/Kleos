"use client";

import React, { useState, useEffect } from "react";
import { profile as initialProfile } from "@/content/profile";
import { Profile } from "@/content/types";

// Importação dinâmica dos blocos para evitar problemas de SSR com localStorage
import { BlocoPresenca } from "@/components/editorial/BlocoPresenca";
import { BlocoVisao } from "@/components/editorial/BlocoVisao";
import { BlocoNarrativa } from "@/components/editorial/BlocoNarrativa";
import { BlocoArtefatos } from "@/components/editorial/BlocoArtefatos";
import { BlocoEncerramento } from "@/components/editorial/BlocoEncerramento";

export default function PreviewPage() {
  const [data, setData] = useState<Profile | null>(null);

  useEffect(() => {
    const draft = localStorage.getItem("kleos_profile_draft");
    if (draft) {
      try {
        setData(JSON.parse(draft));
      } catch (e) {
        setData(initialProfile);
      }
    } else {
      setData(initialProfile);
    }
  }, []);

  if (!data) return null;

  // Nota: Os componentes editoriais atuais importam 'profile' diretamente de '@/content/profile'.
  // Para que o Preview funcione com dados do localStorage sem refatorar todos os componentes para props,
  // vamos usar uma abordagem de "injetar" os dados se necessário ou aceitar que o Preview reflete o profile.ts atual
  // e o Editor gera o arquivo. 
  // MAS o pedido foi: "Consome os dados preenchidos no editor (estado local)".
  // Vou ajustar os componentes editoriais para aceitarem dados opcionais via props.

  return (
    <main className="min-h-screen selection:bg-ink selection:text-paper">
      <article>
        <BlocoPresenca data={data.presence} />
        <BlocoVisao data={data.vision} />
        <BlocoNarrativa data={data.construction} />
        <BlocoArtefatos data={data.artifacts} />
        <BlocoEncerramento data={data.closing} />
      </article>
    </main>
  );
}
