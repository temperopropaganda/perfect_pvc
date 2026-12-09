import {
  MediaControlBar,
  MediaController,
  MediaFullscreenButton,
  MediaLoadingIndicator,
  MediaMuteButton,
  MediaPlayButton,
  MediaTimeDisplay,
  MediaTimeRange,
  MediaVolumeRange,
} from "media-chrome/react";

import { publicUrl } from "@src/lib/public-url";
import { cn } from "@src/lib/utils";

type VideoPlayerProps = {
  src: string;
  // Imagem exibida antes do primeiro quadro (arquivo único em public/).
  poster: string;
  label: string;
  autoPlay?: boolean;
  className?: string;
};

// Player com controles próprios (Media Chrome) sobre o <video> nativo: sem marca nem sugestões de
// terceiros. As cores vêm dos tokens via variáveis CSS do Media Chrome.
const THEME = [
  "[--media-font-family:var(--font-sans)]",
  "[--media-primary-color:var(--color-graphite-50)]",
  "[--media-secondary-color:transparent]",
  "[--media-icon-color:var(--color-graphite-50)]",
  "[--media-control-background:transparent]",
  "[--media-control-hover-background:color-mix(in_oklab,var(--color-graphite-50)_12%,transparent)]",
  "[--media-control-padding:10px]",
  "[--media-range-track-background:color-mix(in_oklab,var(--color-graphite-50)_28%,transparent)]",
  "[--media-range-bar-color:var(--color-graphite-50)]",
  "[--media-range-thumb-background:var(--color-graphite-50)]",
  "[--media-range-track-height:3px]",
  "[--media-time-range-buffered-color:color-mix(in_oklab,var(--color-graphite-50)_45%,transparent)]",
  "[--media-preview-time-background:var(--color-graphite-950)]",
  "[--media-tooltip-display:none]",
].join(" ");

export const VideoPlayer = ({ src, poster, label, autoPlay, className }: VideoPlayerProps) => (
  <MediaController className={cn("block size-full", THEME, className)}>
    <video
      slot="media"
      src={publicUrl(src)}
      poster={poster}
      preload="metadata"
      playsInline
      autoPlay={autoPlay}
      aria-label={label}
      className="size-full object-cover"
    />
    <MediaLoadingIndicator slot="centered-chrome" noAutohide />
    <MediaControlBar className="w-full gap-1 bg-linear-to-t from-scrim/75 to-transparent px-3 pb-2 pt-12 md:px-5 md:pb-3">
      <MediaPlayButton />
      <MediaTimeRange className="flex-1" />
      <MediaTimeDisplay showDuration className="tabular-nums" />
      <MediaMuteButton />
      <MediaVolumeRange className="hidden w-24 md:block" />
      <MediaFullscreenButton />
    </MediaControlBar>
  </MediaController>
);
