# Penang LRT Mutiara Line Community Portal

A community information portal for the Penang LRT Mutiara Line construction works. Residents and local businesses can check closures and detours, follow construction activity, discuss the project with neighbours, and submit and track complaints. The project team gets a staff console to respond to complaints and moderate the forum.

> **Status:** front-end prototype. There is no backend yet: data lives in the browser (`localStorage`) and sign-in runs in memory. See [Prototype limitations](#prototype-limitations).

<!-- Add a screenshot: ![Home page](docs/screenshots/home.png) -->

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

Passwords are stored only as SHA-256 hashes in the seed file. Replace them with hashes of passwords of your choice, or list the demo passwords here, before sharing the project.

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

## Prototype limitations

This project is a front-end prototype, so some things work differently from a production system:

- **No backend or database.** Forum posts, complaints and photos are saved in `localStorage` (`src/lib/store.ts`) and are lost when the browser data is cleared. Staff can reset to the sample data from the console.
- **Sign-in is simulated.** Accounts are kept in memory (`AuthContext`), so registrations and profile changes reset on refresh. Passwords are hashed in the browser.
- **Permission checks run in the browser.** Rules such as "only staff can moderate" and "only signed-in users can report" are enforced in the action functions (`src/features/*/actions.ts`), which is the layer to move to API routes when a backend is added.
- **Photos are stored as compressed JPEG data in `localStorage`**, which has a small size limit.
- **Seed data and dates** come from `src/lib/mockData.ts` and are generated relative to today.

## Roadmap

- Backend with a real database, server-side authentication and authorisation
- File storage for photos
- Interactive construction map, schedule and announcements pages (currently placeholders)
- Email notifications for complaint updates

## Acknowledgements

Built with Next.js. Project information is based on the public Penang LRT Mutiara Line project; see the [official website](https://laluanmutiara.mymrt.com.my/).

## License

Add a license for your project here (for example MIT), or remove this section.
