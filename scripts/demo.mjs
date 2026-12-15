// Runs the app against local Firebase emulators filled with made-up data.
// Needs Java 21+. Nothing here can reach the real database or Stripe account:
// "demo-" projects are local only, and the Stripe/TinyURL keys are blanked out.
import { spawn } from "node:child_process";

const project = "demo-flipassist";
const command = process.argv.slice(2).join(" ") || "npx next dev";

const child = spawn(
  "npx",
  [
    "--yes",
    "firebase-tools@latest",
    "emulators:exec",
    "--project",
    project,
    "--only",
    "auth,firestore",
    `node scripts/seed-demo.mjs && ${command}`,
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_USE_EMULATORS: "true",
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: project,
      NEXT_PUBLIC_FIREBASE_API_KEY: "demo",
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
      NEXT_PUBLIC_BASE_URL: "http://localhost:3000",
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_test_demo",
      STRIPE_SECRET_KEY: "sk_test_demo",
      STRIPE_WEBHOOK_SECRET: "whsec_demo",
      TINY_URL_API_KEY: "demo",
    },
  },
);
child.on("exit", (code) => process.exit(code ?? 0));
