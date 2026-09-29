"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Profile } from "@/content/types";
import { profile as finalProfile } from "@/content/profile";
import JSZip from "jszip";

// Componentes do Portfolio
import { BlocoPresenca } from "@/components/editorial/BlocoPresenca";
import { BlocoVisao } from "@/components/editorial/BlocoVisao";
import { BlocoNarrativa } from "@/components/editorial/BlocoNarrativa";
import { BlocoArtefatos } from "@/components/editorial/BlocoArtefatos";
import { BlocoEncerramento } from "@/components/editorial/BlocoEncerramento";

type Step = "perfil" | "visao" | "metodo" | "projetos" | "conclusao" | "publicar";

export default function Page() {
  const [isClient, setIsClient] = useState(false);
  const [step, setStep] = useState<Step>("perfil");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>(finalProfile);
  const exportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const feedback = useMemo(() => {
    const msgs: string[] = [];
    if (step === "perfil") {
      if (profile.presence.intention.includes("\n")) msgs.push("O resumo profissional deve ser uma frase única.");
      if (/\b(ajudo|ajudei|facilito|auxilio)\b/i.test(profile.presence.intention)) 
        msgs.push("RAE: Evite verbos de auxílio. Foque em senioridade e impacto técnico.");
    }
    if (step === "publicar") {
      if (!profile.presence.name.trim() || !profile.presence.intention.trim() || !profile.vision.title.trim() || !profile.vision.body.trim() || !profile.closing.text.trim()) {
        msgs.push("Preencha identidade, visão e encerramento antes de exportar.");
      }
      if (profile.construction.length < 3 || profile.construction.length > 4 || profile.construction.some((paragraph) => !paragraph.trim())) {
        msgs.push("Escreva 3 ou 4 parágrafos completos sobre seu método.");
      }
      if (profile.artifacts.length === 0 || profile.artifacts.length > 3 || profile.artifacts.some((artifact) => !artifact.title.trim() || !artifact.tension.trim() || !artifact.decision.trim() || !artifact.proof.trim())) {
        msgs.push("Descreva de 1 a 3 projetos com tensão, decisão e resultado.");
      }
    }
    return msgs;
  }, [profile, step]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const draft = localStorage.getItem("kleos_profile_draft");
      if (draft) {
        try {
          const parsed = JSON.parse(draft) as Profile;
          setProfile(parsed);
          if (parsed.presence?.avatar) setAvatar(parsed.presence.avatar);
        } catch {
          console.warn("Rascunho local inválido; exemplo inicial carregado.");
        }
      }
      setIsClient(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    localStorage.setItem("kleos_profile_draft", JSON.stringify({...profile, presence: {...profile.presence, avatar}}));
  }, [isClient, profile, avatar]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatar(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleProjectImage = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newA = [...profile.artifacts];
        newA[index].image = reader.result as string;
        setProfile({...profile, artifacts: newA});
      };
      reader.readAsDataURL(file);
    }
  };

  const exportPortfolio = async () => {
    if (feedback.length > 0) return;
    setIsExporting(true);
    
    // Pequeno delay para garantir que o React renderizou o hidden div
    setTimeout(async () => {
      try {
      if (!exportRef.current) throw new Error("Conteúdo indisponível para exportação.");

      const zip = new JSZip();
      const assets = zip.folder("assets");

      // Clonar o alvo de exportação para manipular caminhos de imagem
      const tempDiv = exportRef.current.cloneNode(true) as HTMLDivElement;
      const images = tempDiv.querySelectorAll("img");
      
      images.forEach((img, idx) => {
        const src = img.getAttribute("src");
        if (src && src.startsWith("data:")) {
          const mime = src.split(";")[0].split(":")[1];
          let ext = mime.split("/")[1] || "jpg";
          if (ext === "jpeg") ext = "jpg";
          const base64Data = src.split(",")[1];
          
          let fileName = "";
          if (img.closest("section")?.querySelector("span")?.textContent?.includes("Presença")) {
            fileName = `avatar.${ext}`;
          } else {
            fileName = `artifact-${idx}.${ext}`;
          }
          
          assets?.file(fileName, base64Data, { base64: true });
          img.setAttribute("src", `assets/${fileName}`);
        }
      });

      const htmlContent = tempDiv.innerHTML;

      let styles = Array.from(document.styleSheets)
        .map(sheet => {
          try {
            return Array.from(sheet.cssRules).map(rule => rule.cssText).join("\n");
          } catch {
            return "";
          }
        })
        .join("\n");

      for (const match of [...styles.matchAll(/url\(["']?\.\.\/media\/([A-Za-z0-9._-]+)["']?\)/g)]) {
        const [reference, fontFile] = match;
        const response = await fetch(`/_next/static/media/${fontFile}`);
        if (!response.ok) throw new Error(`Fonte indisponível: ${fontFile}`);
        assets?.file(fontFile, await response.arrayBuffer());
        styles = styles.replaceAll(reference, `url("assets/${fontFile}")`);
      }

      const cssVariables = `
:root {
  --font-inter: 'Inter', ui-sans-serif, system-ui;
  --font-newsreader: 'Newsreader', ui-serif, Georgia, serif;
}
`;

      const finalHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${profile.presence.name} | Portfólio</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body class="antialiased font-serif">
    ${htmlContent}
</body>
</html>`;

      zip.file("index.html", finalHtml);
      zip.file("styles.css", cssVariables + styles);

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = "portfolio-kleos.zip";
      a.click();
      
      } catch (error) {
        console.error("Falha ao exportar o portfólio", error);
        window.alert("Não foi possível gerar o ZIP. Revise as imagens e tente novamente.");
      } finally {
        setIsExporting(false);
      }
    }, 500);
  };

  if (!isClient) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans py-12 md:py-24">
      <div className="max-w-4xl mx-auto px-6">
        
        <header className="mb-16 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Kleos</h1>
            <p className="text-slate-500 text-sm mt-1 uppercase tracking-widest font-medium">Autoria & Narrativa Técnica</p>
          </div>
          <div className="flex gap-1.5">
            {(["perfil", "visao", "metodo", "projetos", "conclusao", "publicar"] as Step[]).map((s) => (
              <div key={s} className={`h-1.5 w-6 rounded-full ${step === s ? "bg-blue-600" : "bg-slate-200"}`} />
            ))}
          </div>
        </header>

        <main className="space-y-8">
          {step === "perfil" && (
            <div className="bg-white p-10 border border-slate-200 shadow-sm rounded-2xl space-y-10 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-12">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sua Foto (Identidade)</label>
                  <div className="w-32 h-32 bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden rounded-xl relative group hover:border-blue-400 transition-colors">
                    {avatar ? <img src={avatar} alt="Foto do perfil em edição" className="w-full h-full object-cover" /> : <span className="text-slate-300 text-[10px] uppercase font-bold text-center px-4">Adicionar Foto</span>}
                    <input type="file" onChange={handleAvatarChange} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                  </div>
                </div>
                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Nome Profissional</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={profile.presence.name} onChange={(e) => setProfile({...profile, presence: {...profile.presence, name: e.target.value}})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Resumo da Intenção (Frase Única)</label>
                    <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-24 resize-none" value={profile.presence.intention} onChange={(e) => setProfile({...profile, presence: {...profile.presence, intention: e.target.value}})} />
                  </div>
                </div>
              </div>
              <button onClick={() => setStep("visao")} className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all">Definir Visão Técnica</button>
            </div>
          )}

          {step === "visao" && (
            <div className="bg-white p-10 border border-slate-200 shadow-sm rounded-2xl space-y-10 animate-in fade-in duration-500">
              <div className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Título do Manifesto</label>
                  <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium" value={profile.vision.title} onChange={(e) => setProfile({...profile, vision: {...profile.vision, title: e.target.value}})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Corpo do Manifesto</label>
                  <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-64" value={profile.vision.body} onChange={(e) => setProfile({...profile, vision: {...profile.vision, body: e.target.value}})} />
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep("perfil")} className="px-8 bg-slate-100 text-slate-500 font-bold py-4 rounded-xl hover:bg-slate-200">Voltar</button>
                <button onClick={() => setStep("metodo")} className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800">Detalhar Método</button>
              </div>
            </div>
          )}

          {step === "metodo" && (
            <div className="bg-white p-10 border border-slate-200 shadow-sm rounded-2xl space-y-10 animate-in fade-in duration-500">
              <div className="space-y-6">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Sua Narrativa de Construção (3-4 Parágrafos)</label>
                {profile.construction.map((p, i) => (
                  <textarea key={i} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-32 mb-4" value={p} onChange={(e) => {
                    const newC = [...profile.construction];
                    newC[i] = e.target.value;
                    setProfile({...profile, construction: newC});
                  }} placeholder={`Parágrafo ${i+1}...`} />
                ))}
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep("visao")} className="px-8 bg-slate-100 text-slate-500 font-bold py-4 rounded-xl hover:bg-slate-200">Voltar</button>
                <button onClick={() => setStep("projetos")} className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800">Selecionar Projetos</button>
              </div>
            </div>
          )}

          {step === "projetos" && (
            <div className="space-y-12 animate-in fade-in duration-500">
              {profile.artifacts.map((art, i) => (
                <div key={i} className="bg-white p-10 border border-slate-200 shadow-sm rounded-2xl space-y-10 relative">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">Projeto Estratégico {i+1}</span>
                    <button onClick={() => setProfile({...profile, artifacts: profile.artifacts.filter((_, idx) => idx !== i)})} className="text-[10px] text-red-400 font-bold uppercase tracking-widest hover:text-red-600 transition-colors">Remover</button>
                  </div>
                  
                  <div className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-start">
                      <div className="space-y-2">
                        <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Título do Caso de Sucesso</label>
                        <input className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 font-medium" value={art.title} onChange={(e) => {
                          const newA = [...profile.artifacts];
                          newA[i].title = e.target.value;
                          setProfile({...profile, artifacts: newA});
                        }} />
                      </div>
                      
                      {/* Ação de Evidência Visual com destaque */}
                      <div className="space-y-2 min-w-[240px]">
                        <label className="text-[9px] font-bold uppercase tracking-widest text-blue-600 flex items-center gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                          </svg>
                          Adicionar Evidência Visual
                        </label>
                        <div className="relative group overflow-hidden rounded-lg border-2 border-dashed border-blue-100 hover:border-blue-400 transition-all bg-blue-50/30 p-4">
                          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleProjectImage(i, e)} />
                          {art.image ? (
                            <div className="w-full h-20 overflow-hidden rounded"><img src={art.image} alt={`Evidência visual de ${art.title || "projeto"}`} className="w-full h-full object-cover grayscale" /></div>
                          ) : (
                            <div className="text-[10px] text-blue-400 font-bold uppercase text-center py-4">Upload de Sistema / Flow</div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">A Tensão (Conflito)</label>
                        <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm h-32 italic" value={art.tension} onChange={(e) => {
                          const newA = [...profile.artifacts];
                          newA[i].tension = e.target.value;
                          setProfile({...profile, artifacts: newA});
                        }} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">A Decisão (Engenharia)</label>
                        <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm h-32" value={art.decision} onChange={(e) => {
                          const newA = [...profile.artifacts];
                          newA[i].decision = e.target.value;
                          setProfile({...profile, artifacts: newA});
                        }} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">A Prova (Resultado)</label>
                        <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm h-32 font-medium" value={art.proof} onChange={(e) => {
                          const newA = [...profile.artifacts];
                          newA[i].proof = e.target.value;
                          setProfile({...profile, artifacts: newA});
                        }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {profile.artifacts.length < 3 && (
                <button onClick={() => setProfile({...profile, artifacts: [...profile.artifacts, {title: "", year: new Date().getFullYear(), tension: "", decision: "", proof: "", image: ""}]})} className="w-full py-8 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-slate-300 hover:text-slate-500 transition-all">+ Novo Projeto Estratégico</button>
              )}
              <div className="flex gap-4 pt-8">
                <button onClick={() => setStep("metodo")} className="px-8 bg-slate-100 text-slate-500 font-bold py-4 rounded-xl hover:bg-slate-200">Voltar</button>
                <button onClick={() => setStep("conclusao")} className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800">Finalizar Narrativa</button>
              </div>
            </div>
          )}

          {step === "conclusao" && (
            <div className="bg-white p-10 border border-slate-200 shadow-sm rounded-2xl space-y-10 animate-in fade-in duration-500">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Texto de Fechamento (A Intenção)</label>
                <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-40" value={profile.closing.text} onChange={(e) => setProfile({...profile, closing: {...profile.closing, text: e.target.value}})} />
              </div>
              <div className="flex gap-4">
                <button onClick={() => setStep("projetos")} className="px-8 bg-slate-100 text-slate-500 font-bold py-4 rounded-xl hover:bg-slate-200">Voltar</button>
                <button onClick={() => setStep("publicar")} className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100">Exportar Portfolio</button>
              </div>
            </div>
          )}

          {step === "publicar" && (
            <div className="bg-white p-12 border border-slate-200 shadow-xl rounded-3xl text-center space-y-10 animate-in zoom-in-95 duration-500">
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-bold tracking-tight">Seu projeto está pronto</h2>
                <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
                  O Kleos gerou uma versão estática do seu portfolio, preparada para publicação em plataformas de hospedagem — como o GitHub Pages, por exemplo.
                </p>
                <p className="text-[11px] text-slate-400">
                  Se quiser publicar no GitHub Pages, consulte o <a href="https://docs.github.com/pt/pages/getting-started-with-github-pages/creating-a-github-pages-site" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-500 transition-colors">guia oficial</a>.
                </p>
              </div>
              <div className="space-y-4">
                <button 
                  onClick={exportPortfolio} 
                  disabled={isExporting || feedback.length > 0}
                  className="w-full bg-blue-600 text-white font-bold py-5 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 disabled:opacity-50"
                >
                  {isExporting ? "Gerando..." : "Gerar Portfolio (ZIP)"}
                </button>
                <button onClick={() => setStep("perfil")} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600">Revisar Informações</button>
              </div>
            </div>
          )}
        </main>

        {/* Alvo de Exportação (Oculto) */}
        <div style={{ display: 'none' }}>
          <div ref={exportRef}>
            <main className="min-h-screen selection:bg-ink selection:text-paper">
              <article>
                <BlocoPresenca data={profile.presence} avatar={avatar} />
                <BlocoVisao data={profile.vision} />
                <BlocoNarrativa data={profile.construction} />
                <BlocoArtefatos data={profile.artifacts} />
                <BlocoEncerramento data={profile.closing} />
              </article>
            </main>
          </div>
        </div>

        {feedback.length > 0 && (
          <aside className="fixed bottom-4 left-4 right-4 sm:bottom-12 sm:left-auto sm:right-12 sm:max-w-xs p-6 bg-white border border-slate-200 shadow-2xl z-50 animate-in slide-in-from-right-8 duration-500 rounded-2xl">
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-3 block">Rigor Editorial</span>
            <ul className="space-y-3">
              {feedback.map((f, i) => (
                <li key={i} className="text-[11px] leading-relaxed text-red-800 border-l-2 border-red-500 pl-3 italic">{f}</li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
