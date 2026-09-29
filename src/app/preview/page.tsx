"use client";

import React, { useState, useEffect } from "react";
import { profile as initialProfile } from "@/content/profile";
import { Profile } from "@/content/types";

import { BlocoPresenca } from "@/components/editorial/BlocoPresenca";
import { BlocoVisao } from "@/components/editorial/BlocoVisao";
import { BlocoNarrativa } from "@/components/editorial/BlocoNarrativa";
import { BlocoArtefatos } from "@/components/editorial/BlocoArtefatos";
import { BlocoEncerramento } from "@/components/editorial/BlocoEncerramento";

export default function PreviewPage() {
  const [data, setData] = useState<Profile | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const draft = localStorage.getItem("kleos_profile_draft");
      if (draft) {
        try {
          setData(JSON.parse(draft));
        } catch {
          setData(initialProfile);
        }
      } else {
        setData(initialProfile);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!data) return null;

  return (
    <main className="min-h-screen selection:bg-ink selection:text-paper">
      <article>
        <BlocoPresenca data={data.presence} avatar={data.presence.avatar} />
        <BlocoVisao data={data.vision} />
        <BlocoNarrativa data={data.construction} />
        <BlocoArtefatos data={data.artifacts} />
        <BlocoEncerramento data={data.closing} />
      </article>
    </main>
  );
}
