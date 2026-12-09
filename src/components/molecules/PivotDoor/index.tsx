import { cn } from "@src/lib/utils";

type PivotDoorProps = {
  className?: string;
};

// Desenho estático da porta pivotante fechada, com as mesmas proporções da cena 3D
// (PivotDoorScene) e tons próximos dos que a cena renderiza, para a troca pelo 3D não saltar:
// aparece no HTML gerado, enquanto o 3D carrega e onde não há WebGL.
// Vão de 1,00 x 1,80 m; marco de 6 cm; folha com 1 cm de folga; puxador embutido e fechadura do
// lado esquerdo (o do trinco).
export const PivotDoor = ({ className }: PivotDoorProps) => (
  <div aria-hidden="true" className={cn("relative aspect-[5/9]", className)}>
    <div className="absolute -inset-x-[6%] -top-[3.33%] bottom-0 bg-graphite-800" />
    <div className="absolute inset-0 bg-graphite-950" />
    <div className="absolute inset-x-[1%] inset-y-[0.56%] bg-linear-to-b from-graphite-900 to-graphite-950">
      <span className="absolute inset-y-0 left-[18%] w-px bg-graphite-950/60" />
      <span className="absolute bottom-[10%] left-[24%] top-[10%] w-[6%] bg-graphite-950" />
      <span className="absolute left-[33%] top-[57%] h-[3%] w-[2.5%] rounded-[1px] bg-graphite-500" />
    </div>
  </div>
);
