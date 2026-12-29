import Image from "next/image";
import type { ReactNode } from "react";

/** Page title block that matches the home page hero. Pass `image` to show a photo on the right (desktop only). */
export default function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  image,
  variant = "default",
  descriptionOneLine = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  image?: string;
  variant?: "default" | "gradient";
  descriptionOneLine?: boolean;
}) {
  if (variant === "gradient") {
    return (
      <header
        aria-labelledby="gradient-page-heading"
        className="relative w-full overflow-hidden rounded-3xl bg-linear-to-br from-primary via-primary-hover to-secondary text-white shadow-md"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:16px_16px]"
        />
        <div aria-hidden="true" className="absolute -right-20 -top-20 size-56 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex flex-col gap-5 p-5 sm:p-7 md:flex-row md:items-center md:justify-between md:gap-8">
          <div className="flex min-w-0 flex-col gap-2.5">
            <p className="inline-flex w-fit items-center rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white">
              {eyebrow}
            </p>
            <h1 id="gradient-page-heading" className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-white md:text-4xl">
              {title}
            </h1>
            {description && (
              <p
                className={`max-w-2xl text-pretty text-sm leading-relaxed text-white/85 ${
                  descriptionOneLine ? "md:text-sm md:whitespace-nowrap" : "md:text-base"
                }`}
              >
                {description}
              </p>
            )}
          </div>
          {actions && <div className="relative flex flex-wrap gap-3">{actions}</div>}
        </div>
      </header>
    );
  }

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
