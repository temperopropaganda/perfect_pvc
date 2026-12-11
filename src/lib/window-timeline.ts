// Etapas da seção, como na página dos AirPods da Apple: o scroll escolhe a etapa e a janela toca
// a animação até a pose dela, sempre no ritmo do Blender, sem seguir o scroll quadro a quadro.
// step é o item da lista ao lado da janela (0 fechada, 1 gira, 2 tomba); frame é o quadro da pose
// na animação de 151 quadros (0 fechada, 54 giro aberto, 150 tombada). A animação termina tombada:
// voltar o scroll toca o caminho de volta até fechar.
// Cada trecho de scroll é proporcional aos quadros até a pose (cerca de 0,0056 do scroll por
// quadro): rolando num ritmo constante, a janela fica igualmente perto do scroll nas duas etapas.
// No mesmo ritmo, o tombar vai de 38% a 92% do scroll; o resto da seção mostra a janela tombada.
const STAGES: ReadonlyArray<{ start: number; step: number; frame: number }> = [
  { start: 0, step: 0, frame: 0 },
  { start: 0.08, step: 1, frame: 54 },
  { start: 0.38, step: 2, frame: 150 },
];

const stageIndexAt = (scroll: number) => {
  let index = 0;
  STAGES.forEach((stage, i) => {
    if (scroll >= stage.start) index = i;
  });
  return index;
};

export const windowStepAt = (scroll: number) => STAGES[stageIndexAt(scroll)]?.step ?? 0;

export const windowFrameAt = (scroll: number) => STAGES[stageIndexAt(scroll)]?.frame ?? 0;

// Etapa que a janela está mostrando: a da pose para onde ela anda (target é a pose da etapa do
// scroll) ou, parada, a da pose em que está. Quando o scroll passa na frente da animação, a lista
// acompanha a janela, e não o scroll.
export const windowPlayingStepAt = (current: number, target: number) => {
  const heading =
    target > current
      ? STAGES.find((stage) => stage.frame > current)
      : [...STAGES].reverse().find((stage) => stage.frame < current);
  const stage = current === target ? STAGES.find((item) => item.frame === current) : heading;
  return stage?.step ?? 0;
};
