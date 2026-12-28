# Vaibhav & Priya: wedding invitation

Edit the files in `content/`. Nothing else needs to change for names, dates, venues or wording.
Decisions are in `IMPLEMENTATION-PLAN.md`.

Needs Node.js 22.23.4 or newer. This project uses 26.15.1 (`nvm use 26.15.1`).

| Command | What it does |
|---|---|
| `npm install` | First-time setup |
| `npm run dev` | Shows the site at http://localhost:4321 while you edit |
| `npm test` | Checks the content files and the rules for each side |
| `npm run check:live` | Lists what is still missing before launch |
| `npm run build` | Creates the finished site in `dist/`, then prints the twelve PDFs (needs Chrome) |
| `npm run deploy` | Builds, tests and uploads the site to Cloudflare Pages (see below) |
| `npm run test:e2e` | Opens the built site in Chrome and WebKit and tests it as a guest would (run build first) |

## Personal invitations

Open `/link/` on the site, choose the relation, type the name and send the link on WhatsApp.
The links stay short enough to type by hand:

| Link | Guest sees |
|---|---|
| `/groom/` | The general invitation |
| `/groom/?to=mama.Ramesh` | आदरणीय Ramesh मामाजी, with a message for elders |
| `/bride/?to=mausi.Sunita.f` | The same for Sunita Mausi, "and family" |
| `/?to=Amit` | A name with no relation |

Relations, spellings and messages are in `content/guests.yaml`.
Anyone with a link can read or change the name in it, so put nothing private there.

## Watching it like a film

After the thread is untied the invitation plays by itself. The bar at the bottom has previous, play or pause,
next, speed, music and flowers, and the line above it can be dragged. Scrolling by hand pauses it.
The music is generated in the browser (`src/scripts/sound.ts`), so there is no recording to license.

## The three forms of the invitation

| Form | Where | What it is |
|---|---|---|
| Website | `/groom/` | The animated invitation |
| Website PDF | Buttons at the end of the website, and `/link/` | A copy of the website on A4 pages, to share on WhatsApp or print at home |
| Patrika | `/groom/patrika/` | The traditional card for the post: four A4 pages, which also print as one folded sheet |

Use `/bride/` or `/` in place of `/groom/`, and put `/en` in front for English. All three read the same content files.
`npm run build` prints both PDFs for each view and language into `dist/pdf/`, so run it again after changing content.

The patrika prints on A4. For the post, open its PDF in Adobe Reader, choose "Booklet" and "Both sides", and fold the sheet down the middle.
For a blank name, use the link without `?to=`; it has lines for writing the name by hand.

A named guest gets their own copy, with their name and link on it. The website PDF also has their message:

- **Family:** open `/link/`, fill in the guest, then download the PDF or share it straight to WhatsApp.
- **PDF link:** add `#pdf` to any personal link, such as `/groom/?to=mama.Ramesh.f#pdf`. Opening it downloads that guest's PDF.
- **Patrika:** open `/groom/patrika/?to=mama.Ramesh.f` and download, share or print it.

The PDFs are made in the browser and nothing is uploaded. `src/lib/print-places.ts` says where the guest's details go.

## Sharing, calendar and venue

- **Preview and status card:** `npm run build` photographs `/groom/poster/` and the others into `dist/images`: the picture WhatsApp shows beside a link, and an upright card for a WhatsApp status.
- **Calendar:** `/groom/calendar.ics` holds that side's ceremonies. One button beside the venue adds them all, on Android and iPhone. A ceremony with no time is a whole-day entry.
- **Venue:** the scene, map link and ways to get there come from `content/venues.yaml`. Only the Vivah is at Kamla Shree Resort. For each other ceremony, add its place to `venues.yaml` and name it under `venue` in `events.yaml`; until then its place is simply not shown.
- **Contact:** fill in `contact` in `groom.yaml` or `bride.yaml` and a "Reply on WhatsApp" button appears beside the venue.

## Details still to fill in

`npm run check:live` lists them. The live site leaves out any line that is still empty; a draft shows dotted lines.

| What | File |
|---|---|
| Grandparents, parents and home of the couple | `content/wedding.yaml` |
| विनीत, स्वागताकांक्षी, दर्शनाभिलाषी, स्वर्ग से आशीर्वाद, बाल मनुहार, प्रेषक, baraat note | `content/families/groom.yaml`, `bride.yaml` |
| Times (`start`, `end`), venue, tithi and rites of each ceremony | `content/events.yaml` |
| Venue names and maps | `content/venues.yaml` |

## Choosing the ceremonies

`content/events.yaml` holds every ceremony, with wording in both languages, artwork and colours.
**A ceremony appears once it has a date**, on the website, in the PDF and on the patrika. Set `date: null` to take one away.

- Not in use yet: हल्दी, वरीक्षा, सगाई, लगन, गणेश पूजन, कथा एवं हवन, भात, वधू प्रवेश, आशीर्वाद समारोह (reception), चौथी.
- `sides` says whose invitation it is in, and `part` (morning, noon, evening, night) is shown until the time is known.
- Several ceremonies may share a date. The website gives each its own scene and links them; the patrika puts them on one card.
- For a date outside 22 to 28 February, change the dates in `content/wedding.yaml` too.

## Putting it online

The site is plain files on **Cloudflare Pages**. There are no Workers, Functions or database.
Guest names are read from the link by the guest's own browser.

1. Once only: `npx wrangler@4 login`, then `npx wrangler@4 pages project create vaibhav-priya --production-branch main`.
2. Each time: `npm run deploy`.
3. Once only: in the Cloudflare dashboard, open the project, then Custom domains, and add `wedding.vaibhavdubay.com`. QR codes and links in the PDFs use this address.

The folder `dist/` can also be dragged into the dashboard (Workers & Pages, Create, Pages, Upload assets).
Build on this computer rather than in Cloudflare, because printing the PDFs needs Chrome.

## Draft and live

`stage: draft` in `content/wedding.yaml` shows everything, with a Draft label.
`stage: live`, in use since 25 December 2026, refuses to build while required details are missing or a dated ceremony is still a draft.

## Browser tests

`e2e/` holds the Playwright tests. They open the built site, so run `npm run build` first.

- `npm run test:e2e` runs every check in Chrome and in WebKit, the engine of Safari. Install WebKit once with `npx playwright install webkit`.
- `npm run test:screens` photographs the opening and every film stop on four screen sizes into `e2e/screens/`.
