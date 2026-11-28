import baseConfig from "@varsha/config/eslint";

export default [
  ...baseConfig,
  {
    ignores: ["next-env.d.ts", ".next/**", "out/**"],
  },
];
