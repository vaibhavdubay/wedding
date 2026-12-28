# Vaibhav & Priya: Wedding Invitation Website, Final Plan

Prepared 19 December 2026. This replaces the original master prompt; everything worth keeping from it is here.

- **Facts about the wedding** live in the workbook, `Vaibhav Dubay & Priya Mishra — Wedding I.md`. Fill it in as the families confirm things.
- **Decisions about the website** live in this file.

> **Update, 25 December 2026.** The groom gave the final days, which replace the table in section 4:
> 22 Tilak · 23 Manger Mati · 24 Mandap Chhajan and Matrika Pujan · 25 Upanayan (groom's side only) · 26 Mehandi and Sangeet ·
> 27 Baarat, and the Vivah at night · 28 Bidai. Both sides see every day but the 25th. Haldi has no date for now.
> The Vivah is at Kamla Shree Resort, Tifra, Bilaspur, Chhattisgarh. The other ceremonies are held elsewhere, and their places are still needed. The surname is spelt Dubay everywhere.
> The site is at the live stage, and phase 4 (calendar, venue, sharing, preview images, status cards) is built.
> A photo gallery waits for photos.

---

## 1. What we are building

A Hindi-first, mobile-first invitation that opens like a traditional **lagna patrika** (the handwritten wedding letter tied with sacred red thread). The guest then chooses **वर पक्ष** (groom's side) or **वधू पक्ष** (bride's side) and gets an invitation written by that family.

It will be a static site on Cloudflare Pages at `wedding.vaibhavdubay.com`, with no database or login. Most guests will open it from WhatsApp on an Android phone, so that is the main design target.

## 2. Settle these first

| # | Question | Why it matters | Assumed until you answer |
|---|---|---|---|
| 1 | ~~Which month and year?~~ **Answered: February 2027**, so Monday 22 to Sunday 28. | Weekdays, countdown and calendar buttons. | Settled. |
| 2 | **When is the Vivah itself?** The list goes from Baraat Prasthan (27) to Bidai (28) with no wedding ceremony. | It is the main event, and guests need its time and venue most. | Vivah on the night of Saturday 27 into Sunday 28 February, shown as a draft only. |
| 3 | **Where?** Both families are from Uttar Pradesh (confirmed); district, city and venue still needed. | Maps, travel, local customs and the regional style of the artwork. | General UP style; venue blocks stay hidden. |
| 4 | **Is the Upanayan on the 25th for Vaibhav?** The notes say both "the boy" and "the groom". | Decides the wording and who hosts it. | Yes, hosted by the groom's family. |
| 5 | **Is it मांगर माटी or मागर माटी?** A Patrika report filed under Satna news describes "मागर माटी": women bring earth, with music, to build the chulha near the mandap. That closely resembles your event. | Spelling and description. | Your spelling, with no description. |
| 6 | **Dubay or Dubey?** The workbook and domain say Dubay; you have since written Dubey. Is the Hindi दुबे? | It appears on the cover, in the PDF and in WhatsApp previews. | Dubay and दुबे, both marked as drafts. |

None of these stops the build from starting. They do stop the final launch.

## 3. Design concept: one sacred thread

**A single red mauli thread runs through the whole invitation.** It gives the site its own identity and replaces the usual envelope and wax seal, which are Western stationery.

1. It ties the closed patrika. One tap unties it.
2. It runs down the page as the timeline, with a knot for each ceremony.
3. At the Upanayan it gives way to **three white strands**, for the janeu.
4. At the Vivah, the groom's and bride's threads join in the **gathbandhan** knot.
5. At the end it ties the closing blessing.

**The page's light follows the ceremonies.** Tilak is morning ivory, Haldi is turmeric, Upanayan is quiet white and saffron, Baraat is dusk, Vivah is firelit night and Bidai is dawn.

### Look

| Element | Choice |
|---|---|
| Base | Ivory `#FFF8EC`, charcoal text `#30251F` |
| Main accents | Maroon `#7D202C`, vermilion `#C84B32`, deep green `#315B43` |
| Gold `#C49A50` | Borders and ornament only, because it is too pale for text on ivory |
| Groom's side accent | Kesariya and deep green |
| Bride's side accent | Sindoor and maroon |
| Hindi headings / body | Tiro Devanagari Hindi / Noto Sans Devanagari |
| English headings / body | Cormorant Garamond / a quiet sans-serif |
| Traditional detail | Haldi-kumkum marks on the card corners, mango-leaf toran, kalash, banana-stem mandap |

Fonts are self-hosted.

### Artwork

- **Drawn in code as SVG:** thread, borders, toran, kalash, diya, mandap, havan fire, ceremony emblems and a stylised Ganesh line motif. These stay sharp in print and load quickly.
- **Couple and ritual scenes:** stylised silhouettes at launch. Code-drawn realistic faces tend to look cheap, so a commissioned painting is the best upgrade. The layout will have a place ready for it.
- **Photographs:** optional. The design must look complete without any.

### Motion

- The signature moments are untying the thread, the thread drawing itself on scroll, and the gathbandhan. Everything else is a quiet fade.
- The opening is always skippable and is not repeated during the same visit.
- The "reduce motion" phone setting is respected, and the invitation is readable even if scripts fail.
- Music is generated in the browser (tanpura, flute, bells, dhol for the baraat), starts only on tap and always has a visible stop button. A licensed shehnai recording can replace it.

## 4. Groom's side and bride's side

After the patrika opens:

> **आप किस पक्ष से पधार रहे हैं?**
> वर पक्ष · वधू पक्ष · दोनों परिवार

The choice is kept in session storage until the tab is closed, can be changed at any time from the header, and **each side has its own link**. Each family shares its own link, so most guests never need to choose.

| | Groom's side | Bride's side | Both families |
|---|---|---|---|
| Names read | चि. वैभव संग आयु. प्रिया | आयु. प्रिया संग चि. वैभव | Both families, equal weight |
| Invitation from | Dubay family | Mishra family | Both |
| Family shown first | Groom's, in full; bride's in brief | Bride's, in full; groom's in brief | Side by side |
| Contacts, venue, travel | Groom's side | Bride's side | Shared venue |
| WhatsApp preview | Own image and text | Own image and text | Shared |

### The same day, seen from each side

Each event is stored once, with a host and optional wording for each side. The dates are February 2027. Your days are unchanged; the two rows marked **added** fill the gaps in a traditional UP sequence and stay drafts until the families agree.

| Date | Ceremony | Groom's side sees | Bride's side sees |
|---|---|---|---|
| Mon 22 | तिलक | Receiving the tilak | Taking the tilak |
| Tue 23 | मांगर माटी | Own family's ceremony | Own family's ceremony, if held |
| Wed 24 | हल्दी | Groom's haldi | Bride's haldi |
| Thu 25 | उपनयन / जनेऊ | Full dedicated section | Hidden unless requested |
| Thu 25 | मेहंदी, संगीत **(added, date is a suggestion)** | Not shown | Mehndi by day, Sangeet in the evening |
| Fri 26 | मंडप एवं मातृ पूजन **(added)** | Family ceremony | Family ceremony |
| Sat 27 | बारात | **बारात प्रस्थान**: assembly and departure | **बारात स्वागत / द्वारपूजा**: arrival and welcome |
| Sat 27, night | शुभ विवाह **(added)** | Main event | Main event |
| Sun 28, morning | विदाई | Bidai, then वधू प्रवेश if wanted | Bidai |

**How this fits tradition**

- Accounts of UP and Bihar weddings put the earth-bringing rite before Haldi, then the mandap, द्वारपूजा on the baraat's arrival, and विदाई after the Vivah. Your days already follow that order.
- Online panchang lists include **25 February for Upanayan** and **27 February for Vivah**. One gives the Vivah window as 10:08 PM on the 27th to 6:59 AM on the 28th.
- Those sites disagree on timings, and muhurat depends on the city. **The panditji must set the actual times.** No muhurat goes on the site until then.
- If the panditji prefers the mandap and मातृ पूजन before the Upanayan, the order is one edit in the events file.

## 5. What the guest sees, in order

1. **Patrika opening.** A side's own link goes straight in; only the plain link asks which side. There is no menu for changing sides.
2. **Mangalacharan:** Shri Ganesha between two lamps, and the approved shloka.
3. **Names** and, once confirmed, the date and countdown.
4. **Formal invitation** in that family's voice.
5. **Family:** grandparents, parents, siblings and other elders, each with their relationship.
6. **Ceremony timeline** along the thread. Each event has its time, venue, dress and map.
7. **Upanayan Sanskar**, a section of its own.
8. **Vivah**, the emotional peak, with an optional short guide to the rites (section 6).
9. **Venue and travel:** directions, station, airport, parking, stay.
10. **Gallery**, only if photos are supplied.
11. **Closing:** blessing, traditional sign-offs, then share, calendar and PDF.

Anything without information disappears cleanly. There are no "coming soon" boxes.

On phones and desktop, a bottom bar holds the film controls. Shortcuts to **Venue · Family · Share** join it once those sections exist.

## 6. Keeping it true to Brahmin tradition

The invitation follows the conventions of a printed North Indian card:

- **॥ श्री गणेशाय नमः ॥** at the head, with the family's kuldevta if they wish.
- Honorifics used consistently: चि., आयु., श्री, श्रीमती, and स्व. for departed elders.
- Lists for **विनीत**, **दर्शनाभिलाषी**, **स्वागतोत्सुक** and **उत्तरापेक्षी**.
- An optional **बाल मनुहार**, the playful line from the children of the house.
- Optional tithi, paksha, nakshatra and muhurat beside the calendar date, only as given by the panditji.

**Vivah rites guide.** Candidates are द्वारचार, जयमाला, कन्यादान, पाणिग्रहण, विवाह होम, लाजा होम, अश्मारोहण, फेरे, सप्तपदी, सिन्दूर दान and आशीर्वाद. All start switched off. The order and selection vary by region and family, so the panditji confirms which appear and in what order.

**Uttar Pradesh customs to ask both families about.** Names and practice change between Purvanchal, Awadh, Braj and Bundelkhand, so these are prompts only and start switched off: मटमंगरा (bringing the earth, possibly your मांगर माटी), तेल, मातृ पूजन, द्वारपूजा, परछन, कोहबर and खिचड़ी.

**Never invented or guessed:** gotra, community, Veda/shakha, kuldevta, muhurat, relatives' names, the source of a shloka. Gotra stays hidden unless both families want it. The Gayatri upadesha and other initiation mantras are not published.

**Opening shloka:** वक्रतुण्ड महाकाय… is the candidate. It is presented as a devotional verse, not a Vedic mantra, and needs a family elder's or panditji's approval.

## 7. Features

| Included | Detail |
|---|---|
| Hindi and English | Full switch on every page, Hindi by default, no machine translation |
| Calendar | One `.ics` file with all of that side's events, from one button beside the venue |
| Maps | Directions and copy-address per venue |
| Sharing | WhatsApp first, then the phone's share menu, then copy link |
| Website PDF | A copy of the website in phone-shaped pages: 3 views × 2 languages, with QR code. Each guest can have a copy with their own name, message and link, made in the browser |
| Patrika for the post | Separate from the website: four A4 pages that print as one folded sheet, in the style of a printed UP card, with room for the address |
| Many ceremonies | `events.yaml` holds 19 ceremonies; one appears once it has a date. Several may share a day |
| WhatsApp status card | Vertical image for each side |
| Countdown | Appears only once the date is confirmed |
| Film mode | The invitation plays by itself after the opening, scene by scene. Guests can play, pause, step, scrub, change speed, add music or shower flowers; scrolling by hand pauses it |
| Personal invitations | Optional `?to=mama.Ramesh` on any link names the guest on the cover, adds a message suited to the relation, and is kept when the guest changes language. A `/link/` page makes the links and opens WhatsApp. WhatsApp's preview card stays general, because the site is static |

**Left out on purpose**

- **RSVP form:** a static site cannot store replies. If wanted, an "RSVP on WhatsApp" button to an approved number does the job.
- **Analytics and trackers.**
- **5×7 inch card:** the status card is more useful. It can be added later.
- **Search engine listing:** pages are marked `noindex`, because they carry family names, dates and venues. WhatsApp previews still work. This discourages search listing but does not make the site private.

## 8. Technology

| Part | Choice | Reason |
|---|---|---|
| Framework | **Astro** (static) + TypeScript | Sends finished HTML, so it is fast on modest phones |
| Interaction | Small plain scripts, **no React or animation library** | Nothing here needs them |
| 3D petals | **Three.js**, only for the petal shower (पुष्प वर्षा) when the thread is untied and at the Vivah | Loads after the page, about 130 KB compressed. Skipped on slow networks, modest phones, reduced motion or no WebGL; those guests lose only the petals |
| Styling | Hand-written CSS with design tokens | The design is too specific for a utility framework |
| Content | **YAML files** checked by Zod | Easier than JSON for Hindi text: fewer quotes and commas to break |
| PDF | Headless Chrome, at build time | Uses a real browser's Devanagari shaping, where many PDF libraries break matras and conjuncts |
| Tests | Vitest and Playwright | Logic, plus real pages at phone sizes |
| Hosting | **Cloudflare Pages** | As you asked; static requests are free and unlimited |

Cloudflare now steers new projects towards Workers, but Pages still works and suits this site. The output is plain static files, so moving later would be simple.

### Structure

```text
content/            <- the only folder you edit
  wedding.yaml        names, date, stage, switches
  families/groom.yaml
  families/bride.yaml
  events.yaml
  venues.yaml
  rites.yaml
  verses.yaml
public/             photos, artwork, fonts, music
src/
  components/  layouts/  pages/  styles/  i18n/
  lib/                schema, side filtering, calendar
scripts/            readiness check, PDF and image generation
tests/
```

### Addresses

| View | Hindi | English |
|---|---|---|
| Both families | `/` | `/en/` |
| Groom's side | `/groom/` | `/en/groom/` |
| Bride's side | `/bride/` | `/en/bride/` |
| Patrika for the post | `/patrika/`, `/groom/patrika/`, `/bride/patrika/` | The same under `/en/` |

Every page also supports direct links to an event, such as `/groom/#upanayan`.

### Content safety

Every fact that needs approval is marked `draft` or `confirmed`.

- **Draft stage** shows everything, with a visible "Draft" ribbon, for family review.
- **Live stage** refuses to build if the date, Vivah, the Vivah's venue, the names or a shown verse is unconfirmed. Unconfirmed optional items are left out of the pages, calendar files and PDFs.

Event times store both start and end dates, so a Vivah that crosses midnight is handled correctly in India time.

## 9. Build order

**Status, 19 December 2026:** phases 0 and 1 are built, except that the Git repository has not been created. The phase 2 design proof is ready for your approval and already shows every ceremony in all six pages.

| Phase | Work | Done when |
|---|---|---|
| **0. Setup** | Install Node.js (missing on this PC; current LTS supported by Astro), create the Astro project and a **private** Git repository | Empty site builds |
| **1. Content** | Schemas, YAML files seeded from the workbook, side filtering, draft/live check | Tests prove each side gets the right events and drafts cannot go live |
| **2. Design proof** | Patrika opening, side choice, names and one timeline event, on a phone | **You approve the look before the rest is built** |
| **3. Full invitation** | All sections, three views, two languages, all artwork | All six pages complete in draft |
| **4. Take-away items** | Calendar, maps, sharing, preview images, status cards, PDFs | Files open correctly in real apps |
| **5. Quality** | Checks in section 10, fixes | All checks pass |
| **6. Draft online** | Deploy to a preview address | Both families review on their own phones |
| **7. Launch** | Confirmed details entered, live check passes, domain connected | Final link tested and shared |

**Deployment.** Direct upload to Cloudflare Pages with `npm run deploy`, from this computer, because printing the PDFs needs Chrome. Plain files only: no Workers or Functions. Steps are in the README.

## 10. Quality bar

- **Phones:** 320, 360, 390 and 430 px wide, then tablet and desktop, with no sideways scrolling. Also checked inside WhatsApp's browser and on an iPhone.
- **Speed:** main content visible within 2.5 s on a simulated mid-range Android on 4G; under 50 KB of compressed JavaScript, not counting the optional 3D petals.
- **Hindi:** no clipped matras or broken conjuncts, on screen or in the PDF.
- **Accessibility:** keyboard use, visible focus, readable contrast, correct language tags, reduced motion.
- **Calendar:** files imported into Google and Apple Calendar, including the overnight Vivah.
- **PDF:** every page inspected, fonts embedded, no clipping or blank pages, QR code scanned.
- **Sides:** groom and bride pages carry equal care, and neither leaks the other's private contacts.

## 11. What I need from you

**To launch**

- [x] Month and year: February 2027
- [ ] Vivah date, time and venue
- [ ] Time and venue for each public event
- [ ] Spelling of both names in English and Hindi (Dubay or Dubey)
- [ ] Parents' and grandparents' names for both sides, in Hindi and English, with श्री / श्रीमती / स्व.
- [ ] Which events each side wants to show
- [ ] Approval of the invitation wording and shloka. I will draft the wording.

**Makes it better**

- [ ] Siblings and elders for the विनीत and दर्शनाभिलाषी lists
- [ ] One approved contact for each side
- [ ] Home district of each family within Uttar Pradesh, for the artwork and local customs
- [ ] Couple photo or commissioned illustration
- [ ] Tithi and muhurat from the panditji
- [ ] बाल मनुहार with the children's names
- [ ] Licensed shehnai track

Do not put home addresses, birth dates or personal numbers in the content files unless the family wants them public.

## 12. Sources

- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Pages and Workers compared: https://flaviocopes.com/cloudflare-pages-vs-workers/
- मागर माटी, Patrika (Satna): https://www.patrika.com/satna-news/hindu-shadi-rasam-in-hindi-1-3241510
- Bundelkhand marriage customs: https://bundeliijhalak.com/marriage-rituals-of-bundelkhand/
- UP wedding customs: https://grehlakshmi.com/hindi-lifestyle/unique-wedding-rituals-in-uttar-pradesh
- UP and Bihar rite list: https://www.hindudarmaranjeet.in/2021/04/blog-post_27.html
- February 2027 Vivah dates: https://panditsnearme.com/blog/marriage-muhurat-2027 and https://swarnsiddhi.com/vivah-muhurat/2027/february
- February 2027 Upanayan dates: https://ishvaram.com/muhurat/upanayana/ and https://vedicfeed.com/muhurat/upanayan-muhurat/february-2027/
- Hindu wedding rites and regional variation: https://en.wikipedia.org/wiki/Hindu_wedding
- Calendar standard: https://www.rfc-editor.org/rfc/rfc5545

The cultural sources are background only, read as search summaries. The families and the panditji have the final word.
