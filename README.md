# flipassist

[![Twitter](https://img.shields.io/badge/flipassist-black?logo=x&style=flat-square)](https://twitter.com/flipassist)
[![Discord](https://img.shields.io/badge/flipassist.app-7289DA?logo=discord&style=flat-square)](https://discord.gg/ewTSMprYdg)

Inventory, sales and profit tracking for resellers. flipassist shows what you really made on each flip after platform fees, shipping and expenses.

**[Open flipassist.app](https://www.flipassist.app/)**

[![flipassist demo: dashboard, marking an item as sold, quick search and finances](docs/demo.gif)](https://www.flipassist.app/)

## Features

- **Dashboard:** net profit, sales, expenses and inventory value for any time range, plus ROI, sell-through, average days to sell and profit by month.
- **Inventory:** search, filters and bulk edits. Mark items as sold with fees estimated for you, and spot anything that has been sitting too long.
- **Finances:** log business expenses and see a yearly profit and loss summary.
- **Calculators:** work out fees and profit before you list, and compare what you'd keep on each platform.
- **Tools:** shoe size converter, link shortener, proxy delay calculator, address jigger and more.
- **Quick search:** press <kbd>⌘K</kbd> or <kbd>Ctrl K</kbd> to open any page or item.

The free plan holds 15 items. Pro removes the limit and adds CSV import, CSV export and yearly report export.

## Tech stack

|                  |                                      |
| ---------------- | ------------------------------------ |
| App              | Next.js 16, React 19, TypeScript     |
| Styling          | Tailwind CSS                         |
| Data and sign-in | Firebase (Firestore, Google sign-in) |
| Payments         | Stripe                               |
| Charts           | Chart.js                             |

## Run it locally

You need [Node.js 24](https://nodejs.org/).

```shell
git clone https://github.com/sa6ds/flipassist.git
cd flipassist
npm install
```

### Demo mode

The quickest way to try it. You don't need any accounts or keys, only Java 21 or newer.

```shell
npm run dev:demo
```

Open http://localhost:3000, click **Log in** and pick an account:

- **Alex Demo:** a Pro account with items, sales and expenses
- **Sam New:** an empty free account

Demo mode uses local Firebase emulators, so nothing touches a real database and the data resets when you stop it. Payments and link shortening don't work in this mode.

### With your own Firebase and Stripe

1. Copy the example settings and fill in the values described below:

   ```shell
   cp .env.example .env.local
   ```

2. Publish the database rules in `firestore.rules` to your Firebase project.
3. Start the app at http://localhost:3000:

   ```shell
   npm run dev
   ```

## Configuration

Anything starting with `NEXT_PUBLIC_` is visible in the browser. Never put a secret in one of those.

| Variable                                   | What it is                                                                          |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_FIREBASE_API_KEY`             | Firebase web app config                                                             |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`         | Firebase web app config                                                             |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`          | Firebase web app config                                                             |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`      | Firebase web app config                                                             |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase web app config                                                             |
| `NEXT_PUBLIC_FIREBASE_APP_ID`              | Firebase web app config                                                             |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`      | Firebase web app config                                                             |
| `FIREBASE_ADMIN_CLIENT_EMAIL`              | **Secret.** `client_email` from a Firebase service account key                      |
| `FIREBASE_ADMIN_PRIVATE_KEY`               | **Secret.** `private_key` from the same file, including the `BEGIN` and `END` lines |
| `TINY_URL_API_KEY`                         | **Secret.** TinyURL API key, for the link shortener                                 |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`       | Stripe publishable key                                                              |
| `STRIPE_SECRET_KEY`                        | **Secret.** Stripe secret key                                                       |
| `STRIPE_WEBHOOK_SECRET`                    | **Secret.** Signing secret of the Stripe webhook                                    |
| `NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID`      | Stripe price ID for monthly Pro                                                     |
| `NEXT_PUBLIC_STRIPE_YEARLY_PRICE_ID`       | Stripe price ID for yearly Pro                                                      |
| `NEXT_PUBLIC_BASE_URL`                     | Where the app runs, such as `http://localhost:3000`                                 |

The Stripe webhook should point to `/api/webhook` and send `checkout.session.completed` and `customer.subscription.deleted`.

## Commands

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the app with your own settings |
| `npm run dev:demo`  | Start the app with made-up data      |
| `npm run build`     | Create a production build            |
| `npm run lint`      | Check code style                     |
| `npm run typecheck` | Check types                          |

## License

[MIT](LICENSE)

## Contact

Questions or ideas? [Send a message](https://www.flipassist.app/contact) or join the [Discord](https://discord.gg/ewTSMprYdg).
