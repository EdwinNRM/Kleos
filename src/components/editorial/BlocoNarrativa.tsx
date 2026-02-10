import { profile } from "@/content/profile";

export function BlocoNarrativa({ data }: { data?: string[] }) {
  const construction = data || profile.construction;
  return (
    <section className="py-24">
      <div className="reading-container">
        <span className="text-label mb-12 block">Construção</span>
        <div className="space-y-12">
          {construction.map((bloco, index) => (
            <p key={index} className="text-narrativa text-ink">
              {bloco}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
