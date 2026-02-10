import { Profile } from "./types";

/**
 * Kleos - Mock Editorial de Demonstração
 * Este arquivo serve como exemplo de aplicação do rigor RAE.
 * Substitua estes dados pelo output do seu Editor.
 */
export const profile: Profile = {
  presence: {
    name: "Alexandre Barros",
    intention: "Engenheiro de Produto focado na simplificação de sistemas complexos e na longevidade técnica de produtos digitais.",
  },

  vision: {
    title: "A longevidade de um sistema nasce da recusa à complexidade acidental.",
    body: "O valor de um software é medido pela sua resistência à entropia. Acredito que a sofisticação real não reside na acumulação de abstrações, mas na capacidade de manter a solução estritamente proporcional ao problema. Cada decisão técnica é um compromisso de longo prazo; meu filtro prioriza a clareza da intenção sobre a elegância especulativa.",
  },

  construction: [
    "Início cada construção pelo mapeamento exaustivo das fronteiras do problema. Acredito que a arquitetura deve ser um reflexo direto do domínio, evitando abstrações precoces que mascaram a realidade do produto. Minha prioridade é estabelecer contratos claros entre as partes do sistema.",
    "O equilíbrio entre velocidade de entrega e rigor técnico é o desafio constante de um Engenheiro de Produto. Não busco a perfeição teórica em isolamento, mas a consistência operacional. O trade-off consciente é minha ferramenta principal.",
    "A maturidade técnica se revela no silêncio do sistema em produção. Foco em construir mecanismos de previsibilidade e observabilidade que tornem o software resiliente sob estresse. Para mim, o artefato final não é apenas o código, mas a autonomia que ele proporciona ao produto.",
  ],

  artifacts: [
    {
      title: "Motor de Liquidação Transacional",
      year: 2024,
      tension: "Inconsistências de estado em sistemas financeiros de alta carga.",
      decision: "Isolamento de domínio via Ports and Adapters e máquina de estados determinística.",
      proof: "Redução de 90% nas falhas de conciliação e estabilidade operacional garantida.",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200" 
    },
    {
      title: "Sistema de Design Primitivo",
      year: 2023,
      tension: "Custo insustentável de manutenção em interfaces fragmentadas.",
      decision: "Fundação baseada em tokens semânticos e primitivos composíveis.",
      proof: "Aceleração do ciclo de desenvolvimento sem inflar a dívida técnica visual.",
      image: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&q=80&w=1200"
    }
  ],

  closing: {
    text: "Interessado na intersecção entre arquitetura de software e design de sistemas. Aberto a diálogos técnicos que priorizem a clareza operacional.",
    links: {
      linkedin: "https://linkedin.com/in/exemplo",
      github: "https://github.com/exemplo",
      email: "contato@exemplo.com",
    },
  },
};

function validateProfile(p: Profile) {
  const errors: string[] = [];
  if (p.artifacts.length > 3) errors.push("RAE: Máximo de 3 artefatos.");
  if (p.construction.length < 3 || p.construction.length > 4) errors.push("RAE: 3 ou 4 parágrafos na construção.");
  if (p.presence.intention.includes("\n")) errors.push("RAE: Intenção deve ser frase única.");
  
  const checkEmpty = (obj: Record<string, unknown>, path: string) => {
    for (const key in obj) {
      const val = obj[key];
      if (typeof val === "string" && val.trim() === "") {
        errors.push(`RAE: O campo '${path}.${key}' não pode estar vazio.`);
      } else if (typeof val === "object" && val !== null) {
        checkEmpty(val as Record<string, unknown>, `${path}.${key}`);
      }
    }
  };
  checkEmpty(p, "profile");

  if (errors.length > 0) throw new Error("\n\nKleos — ERRO DE VALIDAÇÃO EDITORIAL:\n" + errors.join("\n") + "\n\n");
}

validateProfile(profile);
