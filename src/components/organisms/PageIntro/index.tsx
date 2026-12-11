import type { PictureSource } from "@src/components/atoms/Picture";
import { RevealText } from "@src/components/atoms/RevealText";
import { RevealImage } from "@src/components/molecules/RevealImage";

type PageIntroProps = {
  label: string;
  title: string;
  text: string;
  meta?: string[];
  photo?: PictureSource;
};

const fadeAt = (index: number) => ({ animationDelay: `${0.5 + index * 0.1}s` });

// Abertura das páginas internas: título editorial grande e uma foto larga que se abre do centro.
export const PageIntro = ({ label, title, text, meta = [], photo }: PageIntroProps) => (
  <section
    data-nav="dark"
    className="dark bg-background pb-6 pt-36 text-foreground md:pb-10 md:pt-48"
  >
    <div className="site-container flex flex-col gap-12 md:gap-16">
      <span className="text-label animate-intro-rise text-graphite-400" style={fadeAt(0)}>
        {label}
      </span>
      <RevealText
        as="h1"
        mode="intro"
        delay={0.1}
        text={title}
        className="text-display max-w-[13ch] text-[clamp(3rem,8.6vw,9.5rem)] text-white"
        emphasisClassName="text-graphite-400"
      />
      <div className="grid gap-8 border-t border-border pt-8 md:grid-cols-12">
        <p
          className="text-lead animate-intro-rise max-w-[44ch] text-graphite-300 md:col-span-6"
          style={fadeAt(1)}
        >
          {text}
        </p>
        {meta.length > 0 && (
          <ul
            className="animate-intro-rise flex flex-wrap gap-x-8 gap-y-2 md:col-span-5 md:col-start-8 md:justify-end"
            style={fadeAt(2)}
          >
            {meta.map((item) => (
              <li key={item} className="text-label text-graphite-400">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
      {photo && (
        <RevealImage
          {...photo}
          intro
          sizes="100vw"
          from="center"
          parallax={14}
          frameClassName="aspect-[4/5] rounded-[6px] sm:aspect-[16/9] lg:aspect-[21/9]"
        />
      )}
    </div>
  </section>
);
