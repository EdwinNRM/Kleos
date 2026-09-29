export type Presence = {
  name: string;
  avatar?: string | null;
  // Frase única. Foco em identidade + valor técnico.
  // Evite verbos de auxílio (ajudo, ajudei, ajudando).
  intention: string;
};

export type Vision = {
  title: string;
  body: string;
};

export type Artifact = {
  title: string;
  year: number;
  tension: string;
  decision: string;
  proof: string;
  image?: string; // Caminho opcional: /artefatos/exemplo.jpg
};

export type Closing = {
  text: string;
  links: {
    linkedin?: string;
    github?: string;
    email?: string;
  };
};

export type Profile = {
  presence: Presence;
  vision: Vision;
  construction: string[];
  artifacts: Artifact[];
  closing: Closing;
};
