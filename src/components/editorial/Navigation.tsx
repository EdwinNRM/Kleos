"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navigation() {
  const pathname = usePathname();
  const isProduction = process.env.NODE_ENV === "production";

  // Em produção, o Editor e a Navegação não devem existir.
  if (isProduction) return null;

  return (
    <nav className="fixed top-0 left-0 w-full z-[100] bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-5xl mx-auto flex justify-between px-6 h-12 items-center">
        <div className="flex items-center gap-6">
          <span className="font-bold text-xs tracking-tight text-slate-900 flex items-center gap-2">
            <span className="w-5 h-5 bg-slate-900 text-white rounded flex items-center justify-center text-[9px]">K</span>
            Kleos
          </span>
          
          <div className="flex gap-1">
            <Link 
              href="/" 
              className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === "/" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-600"}`}
            >
              Autoria
            </Link>
            <Link 
              href="/preview" 
              className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${pathname === "/preview" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-600"}`}
            >
              Visualização
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
