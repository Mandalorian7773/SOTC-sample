# SOTC Journey

**An idea for SOTC: turn the holiday PDF into a travel companion.**

After booking, every traveller gets one link. It opens on any phone and shows the whole holiday: the map, each day, the meals and hotels, and any change of plan. Nothing to install, no sign-in.

> This is an independent concept demo. It is not an official SOTC product and is not connected to SOTC. The sample trips use real places; timings, meals and hotels are examples.

## See it

```bash
npm install
npm run dev
```

Then open:

| Address | What you see |
| --- | --- |
| `http://localhost:3000/` | The idea, in one page |
| `http://localhost:3000/tour/georgia-highlights-demo` | The Georgia demo (7 days, 20 places) |
| `http://localhost:3000/tour/japan-discovery-demo` | A second trip on the same app (4 days, 8 places) |

Needs Node.js 20.9 or newer. No keys, no database, no settings.

## A two-minute walkthrough

1. Open the Georgia demo. It starts on **Day 1**, the first day of the trip.
2. Tap **Open Day 1**. Scroll through the day. Tap **More about this place**.
3. Tap **I've been here**. A stamp is collected.
4. Open **Map**. Choose a day and tap the numbers.
5. Tap **Updates**, then **Change Day 4**. The plan changes everywhere at once.
6. Tap **Ask** and try “Where do we meet?” or “What meals are included?”
7. Open **Passport** and **Trip info**.
8. The **Day 1** button at the top lets you jump to any other day, or start again.

## What is in the demo

| Screen | What it does |
| --- | --- |
| Home | The trip at a glance, with a button for today |
| Days | Each day as a chapter: the story, where to meet, meals, hotel and every place |
| Map | Every place on a real map, day by day, with a link to Google Maps |
| Passport | A stamp for every place visited, small things to try, your own notes and photos |
| Trip info | Meals, hotels, a packing checklist, useful facts and words, emergency numbers |
| Ask | Answers questions from the itinerary |
| Updates | Shows how a change of plan reaches every traveller |
| Share | WhatsApp, copy link, add to calendar, print |

Meals in the samples: breakfast at the hotel, **lunch at an Indian restaurant every day**, and a group dinner.

## What is real and what is a demo

**Works for real:** the map, the days, the place details, stamps, notes and photos, the checklist, sharing, calendar export and printing. What you tick or write is saved on your own device.

**Demo only:**

- The current day. There are no real bookings, so you choose the day with the button at the top.
- Updates and the change of plan. They are created on your device; nothing is sent to anyone.
- The Ask helper. It follows simple rules over the itinerary. There is no AI service and no live information.
- Timings, meals and hotels. They are examples. Hotel names, flights and phone numbers are never invented; the only number shown is the public emergency number.

Photos are openly licensed pictures from Wikimedia Commons, stored in `public/media` and credited at the bottom of every trip. The map uses OpenStreetMap.

## How it is built

One app shows every tour. A tour is a single data file; the screens never mention Georgia.

```
src/
  data/tours/        one file per tour (georgia-highlights-demo.ts, japan-discovery-demo.ts)
  domain/            the shape of a tour and of a traveller's progress (checked with Zod)
  services/          the one place that loads tours; swap it to read from a real system
  features/          one folder per screen: overview, itinerary, map, stop, passport, trip, intro
                     plus the logic behind them: assistant, updates, progress, gamification, shell
  components/ui/     shared pieces: photos, sheets, stamps, animations
  lib/               small helpers: dates, calendar export, sharing, search
```

To add a tour: copy a file in `src/data/tours/`, change the content, and add it to `src/data/tours/index.ts`. It appears at `/tour/<its-name>`.

Built with Next.js, TypeScript, Tailwind CSS, Motion and Leaflet.

## To make it a real product

- Load tours from SOTC's booking system instead of sample files.
- Send each traveller a private link, and fill in flights, hotels and dates from the booking.
- Let tour managers publish changes, with WhatsApp or push notifications.
- Replace the rule-based helper with an AI assistant that only answers from the itinerary.
- Save progress to the traveller's account, and make the app work offline.
- Use SOTC's own photography and a licensed map provider.

## Check and deploy

```bash
npm run check     # lint, type check and build
```

### Put it online with Vercel

The project needs no settings: no environment variables, no database, no keys.

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Choose this repository and press **Import**.
3. Leave every setting as it is (Vercel recognises Next.js) and press **Deploy**.

After that, every push to the `main` branch is deployed automatically.

To deploy from your computer instead, run these **inside this folder**:

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Any other Node host

```bash
npm run build
npm start
```

Other commands: `npm run media:vendor` re-downloads any missing photos, and `npm run media:clean` removes the local copies. Photo authors and licences are listed in [PHOTO-CREDITS.md](PHOTO-CREDITS.md).
