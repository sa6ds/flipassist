import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  { ignores: [".next/**", "next-env.d.ts"] },
  {
    rules: {
      // We sync state from Firebase, the URL and localStorage in effects.
      "react-hooks/set-state-in-effect": "off",
      // Flags react-hook-form's watch(); only matters with React Compiler.
      "react-hooks/incompatible-library": "off",
    },
  },
];

export default config;
