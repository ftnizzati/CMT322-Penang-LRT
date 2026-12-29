# Penang LRT Mutiara Line Community Portal

A community information portal for the Penang LRT Mutiara Line construction works. Residents and local businesses can check closures and detours, follow construction activity, discuss the project with neighbours, and submit and track complaints. The project team gets a staff console to respond to complaints and moderate the forum.

## Features

**For the public**
- **Home dashboard:** urgent notices, status summary, latest updates, upcoming activities, project timeline, and an area filter.
- **Community forum:** browse, search, filter by topic and sort discussions. Signed-in users can start discussions with up to 4 photos, reply, like, report, and delete their own discussions.
- **Complaints:** submit a complaint with up to 3 photos, get a reference number (e.g. `MUT-2026-1007`), and track it through Received → Under Review → In Progress → Resolved. Reopen a resolved complaint with a follow-up.
- **FAQ and contacts:** searchable FAQ, contact directory and emergency information.
- **Accounts:** register, log in, edit profile details and change password.

**For the project team (staff / admin)**
- **Staff console:** assign complaints, send official responses with ready-made templates, and change status.
- **Forum moderation:** review reported posts and replies (with report reasons), hide, unhide or dismiss.

**Access rules**
- Forum content is publicly readable; posting, replying, liking and reporting need an account.
- Complaints are visible only to their author and the project team.
- The staff console is limited to staff and admin accounts.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) and React 19
- TypeScript
- Tailwind CSS v4 (with `tw-animate-css`)
- [lucide-react](https://lucide.dev) icons
- ESLint (`eslint-config-next`)

## Getting started

**Requirements:** Node.js 20.9 or later and npm.

```bash
git clone <your-repo-url>
cd penang-lrt-connect
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint the project |

## Demo accounts

The seed data in `src/lib/mockData.ts` includes sample accounts:

| Role | Email |
| --- | --- |
| Community member | `resident@demo.my`, `business@demo.my`, `kumar@demo.my` |
| Staff | `staff@demo.my`, `farid@demo.my` |
| Admin | `admin@demo.my` |

## Backend: database, photos and hosting

| Part | Used for |
| --- | --- |
| Supabase | The PostgreSQL database (users, complaints, FAQs, forum, announcements) |
| Prisma | How the website talks to that database (`prisma/schema.prisma`) |
| Cloudinary | Storing complaint evidence photos |
| Vercel | Hosting the website |

### First-time setup

1. Copy `.env.example` to `.env` and fill in the values (never commit `.env`).
2. Create the tables: `npx prisma migrate deploy --config prisma7.config.ts`
3. Add the sample data (accounts, announcements, FAQs, contacts): `npx tsx prisma/seed.ts`
4. After pulling changes to `prisma/schema.prisma`, refresh the Prisma client: `npx prisma generate --config prisma7.config.ts`
5. Check the photo storage keys: `npx tsx scripts/check-cloudinary.ts`
6. Start the website: `npm run dev`

### Module 3 (complaints and FAQ): how the data flows

- **Complaints:** the form calls server actions in `src/features/feedback/server.ts`. The server checks who is logged in, validates everything again, and saves to the database. Only the owner and the project team can read a complaint.
- **Photos:** the browser asks the server for a signed permission, sends each photo straight to Cloudinary, and the complaint stores only the photo's Cloudinary id. Photos are private: the website builds a signed link only for the owner and the project team. Without the `CLOUDINARY_*` keys the site still works and keeps photos in the database (old behaviour).
- **FAQ page:** FAQs, the contact directory and the emergency numbers are read from the database on every visit (`src/features/faq/server.ts`). If the database is empty or unreachable the page shows the built-in copy in `src/features/faq/data.ts`.

### Deploy to Vercel

1. Create the Supabase tables first from your own computer (steps 1 to 3 above).
2. In Vercel choose **Add New > Project** and import the GitHub repository. Keep the default build command (`npm run build` already runs `prisma generate`).
3. Under **Settings > Environment Variables** add: `DATABASE_URL`, `DIRECT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (and `CLOUDINARY_PUBLIC_PHOTOS` only if you want public photos). Use the pooled address (port 6543) for `DATABASE_URL`.
4. Deploy. Do not put any secret in a variable that starts with `NEXT_PUBLIC_`; those are visible to everyone.
5. Optional hardening for Supabase: read the comments in `supabase/optional-enable-rls.sql` before running it.

## Project structure

```
src/
├── app/
│   ├── (public)/        # Public pages: home, forum, complaints, FAQ, login, profile…
│   └── admin/(console)/ # Staff console: complaints, forum moderation
├── components/          # Shared UI: Navbar, Footer, PageHeader, form helpers
├── features/            # One folder per feature (components, actions, constants)
│   ├── auth/            # Login, register, session context, route guard
│   ├── community/       # Home dashboard sections
│   ├── console/         # Staff console navigation and guard
│   ├── faq/             # FAQ, contacts, emergency info
│   ├── feedback/        # Complaints
│   ├── forum/           # Discussions, replies, reports, likes, photos
│   └── profile/         # My profile
├── lib/                 # Store, seed data, date/format helpers, image compression
└── types/               # Shared TypeScript types
```

## Acknowledgements

Built with Next.js. Project information is based on the public Penang LRT Mutiara Line project; see the [official website](https://laluanmutiara.mymrt.com.my/).
