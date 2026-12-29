import { Clock, Contact, Globe, Mail, Phone, UserRound, Building2, Route, Landmark, Headset } from "lucide-react";
import { DIRECTORY, type DirectoryEntry } from "../data";
import { TONE } from "../tone";

const ICONS = { c1: Headset, c2: Building2, c3: Route, c4: Landmark } as const;
const link = "font-medium text-secondary hover:underline";

/** Contact directory: a 2-column grid of cards, each with person, phone, email and opening hours. */
export default function ContactDirectory({ entries = DIRECTORY }: { entries?: DirectoryEntry[] }) {
  return (
    <section id="directory" aria-labelledby="directory-heading" className="flex scroll-mt-44 flex-col gap-6 border-t border-border pt-8 md:scroll-mt-32">
      <div className="flex items-center gap-3 pb-2">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
          <Contact className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="directory-heading" className="text-2xl font-bold tracking-wide text-foreground">
            Contact directory
          </h2>
          <p className="text-xs text-muted-foreground">Official contact details for all public users</p>
        </div>
      </div>

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {entries.map((d) => {
          const tone = TONE[d.tone];
          const Icon = ICONS[d.id as keyof typeof ICONS] ?? Building2;
          return (
            <li key={d.id} className={`flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm transition-colors ${tone.hover}`}>
              <div className="flex items-center gap-4">
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${tone.tile}`}>
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{d.name}</h3>
                  <span className={`text-xs font-medium ${tone.label}`}>{d.focus}</span>
                </div>
              </div>

              <ul className="flex flex-col gap-2.5 text-sm text-foreground">
                {d.person && (
                  <li className="flex items-center gap-3">
                    <UserRound className="size-4 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span>{d.person}</span>
                  </li>
                )}
                {d.phone && (
                  <li className="flex items-center gap-3">
                    <Phone className="size-4 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <a href={`tel:${d.phone.replace(/[^\d+]/g, "")}`} className={link}>
                      {d.phone}
                    </a>
                  </li>
                )}
                {d.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="size-4 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <a href={`mailto:${d.email}`} className={`${link} break-all`}>
                      {d.email}
                    </a>
                  </li>
                )}
                {d.website && (
                  <li className="flex items-center gap-3">
                    <Globe className="size-4 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <a href={d.website} target="_blank" rel="noopener noreferrer" className={link}>
                      Official website
                    </a>
                  </li>
                )}
                <li className="flex items-center gap-3">
                  <Clock className="size-4 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span>{d.hours}</span>
                </li>
              </ul>
              {d.sample && <p className="text-xs italic text-muted-foreground">Sample details for this prototype</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
