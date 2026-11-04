import Image from "next/image";
import { ArrowRight } from "lucide-react";

const OFFICIAL_URL = "https://laluanmutiara.mymrt.com.my/ms/lrt-mutiara-line/";

export default function AboutMutiaraLine() {
  return (
    <section
        aria-labelledby="about-heading"
        className="group relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow focus-within:shadow-md hover:shadow-md"
    >
    <div className="relative min-h-40 flex-1 bg-muted lg:min-h-24">
        <Image
        src="/images/About-Mutiara.png"
        alt=""
        fill
        sizes="(min-width: 1024px) 33vw, 100vw"
        className="object-cover"
        />
    </div>

    <div className="flex flex-col gap-3 p-5 md:p-6">
        <h2 id="about-heading" className="text-xl font-bold text-primary md:text-2xl">
          About the Mutiara Line
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          The LRT Mutiara Line is a mass rapid transit system that will connect George Town,
          Bayan Lepas, and surrounding areas, improving mobility and supporting Penang&apos;s
          sustainable growth.
        </p>
        <a
          href={OFFICIAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-link after:absolute after:inset-0 hover:text-link-hover hover:underline"
        >
          Learn more
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          <span className="sr-only">(opens the official website in a new tab)</span>
        </a>
      </div>
    </section>
  );
}