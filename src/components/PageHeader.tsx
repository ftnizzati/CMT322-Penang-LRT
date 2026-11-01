import Image from "next/image";
import type { ReactNode } from "react";

/** Page title block that matches the home page hero. Pass `image` to show a photo on the right (desktop only). */
export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  image,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  /** Path in /public, for example "/images/train.jpg" */
  image?: string;
}) {
  return (
    <header
      className={`relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-xs md:flex-row md:items-end md:justify-between md:p-8 ${
        image ? "md:min-h-64" : ""
      }`}
    >
      {image && (
        <>
          <div aria-hidden="true" className="absolute inset-y-0 right-0 hidden w-3/5 md:block">
            <Image src={image} alt="" fill sizes="(min-width: 768px) 60vw, 0px" className="object-cover object-[75%_center]" />
          </div>
          {/* Fade from the card colour into the photo so the text stays readable */}
          <div aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-r from-card from-35% via-card/80 via-55% to-transparent md:block" />
        </>
      )}

      <div className="relative flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">{eyebrow}</p>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>
        {description && <p className="max-w-md text-pretty leading-relaxed text-muted-foreground md:max-w-lg">{description}</p>}
      </div>
      {actions && <div className="relative flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}
