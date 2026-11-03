import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageSquareText } from "lucide-react";

const TAGLINE = ["More Connections", "Less Traffic", "A Greener Tomorrow"];

export default function Hero() {
  return (
    // Full-bleed: breaks out of the centred <main> container and its top padding.
    <section
      aria-labelledby="hero-heading"
      className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden bg-accent md:-mt-10"
    >
      {/* Photo sits on the right on desktop and fills the hero on mobile */}
      <div className="absolute inset-y-0 right-0 w-full md:w-[75%]">
       <Image
        src="/images/hero-train.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-[75%_center]"
      />
      </div>

      {/* Fade from pale blue (text side) into the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-accent via-accent/85 to-accent/30 md:bg-linear-to-r md:from-accent md:from-30% md:via-accent/70 md:via-45% md:to-transparent md:to-70%"
      />

      <div className="relative mx-auto flex min-h-112 max-w-7xl flex-col justify-center px-4 pb-20 pt-12 md:min-h-104 md:px-6 md:pb-24 md:pt-16">
        <ul className="absolute right-6 top-6 hidden items-center gap-3 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur md:flex">
          {TAGLINE.map((t, i) => (
            <li key={t} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-foreground" />}
              {t}
            </li>
          ))}
        </ul>

        <div className="flex max-w-xl flex-col gap-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Penang LRT Mutiara Line
          </p>

          <h1
            id="hero-heading"
            className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-6xl"
          >
            Check closures.
            <br />
            <span className="text-secondary">Find detours.</span>
          </h1>

          <p className="max-w-md text-pretty text-base leading-relaxed text-foreground/80">
            See road closures, pedestrian detours and business access around the works. Report a
            problem and track it with a reference number.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/map" className="btn btn-primary h-11 rounded-full px-6">
              Open construction map
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/complaints"
              className="btn btn-outline h-11 rounded-full border-secondary bg-white/60 px-6 text-primary"
            >
              <MessageSquareText className="size-4" aria-hidden="true" />
              Submit a complaint
            </Link>
          </div>
        </div>
      </div>

      {/* Curved bottom edge */}
      <div
        aria-hidden="true"
        className="absolute -bottom-px left-1/2 h-8 w-[110%] -translate-x-1/2 rounded-t-[100%] bg-background md:h-12"
      />
    </section>
  );
}
