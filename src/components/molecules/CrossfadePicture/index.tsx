import { useState } from "react";

import { Picture, type PictureSource } from "@src/components/atoms/Picture";
import { cn } from "@src/lib/utils";

type CrossfadePictureProps = {
  source: PictureSource;
  sizes?: string;
  className?: string;
};

type Layer = { source: PictureSource; fade: boolean };

// Troca de foto com esmaecer: a foto nova só aparece depois de carregada, por cima da última
// que já estava na tela. Assim a troca nunca pisca o fundo, mesmo com cliques seguidos.
export const CrossfadePicture = ({ source, sizes, className }: CrossfadePictureProps) => {
  const [layers, setLayers] = useState<Layer[]>([{ source, fade: false }]);
  const [loaded, setLoaded] = useState(source.src);
  const top = layers[layers.length - 1];

  if (top && top.source.src !== source.src) {
    const shown = layers.find((layer) => layer.source.src === loaded) ?? top;
    setLayers(
      shown.source.src === source.src
        ? [{ source, fade: false }]
        : [
            { source: shown.source, fade: false },
            { source, fade: true },
          ],
    );
  }

  return (
    <div className={cn("relative", className)}>
      {layers.map((layer, index) => {
        const current = index === layers.length - 1;
        return (
          <Picture
            key={layer.source.src}
            {...layer.source}
            alt={current ? layer.source.alt : ""}
            aria-hidden={current ? undefined : true}
            sizes={sizes}
            onLoad={() => setLoaded(layer.source.src)}
            className={cn(
              "absolute inset-0 transition-opacity duration-500 ease-glide",
              layer.fade && loaded !== layer.source.src && "opacity-0",
            )}
          />
        );
      })}
    </div>
  );
};
