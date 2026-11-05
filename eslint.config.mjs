import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  // Batas ukuran file: satu tanggung jawab per file, baris tidak melebar.
  // Dikecualikan: data seed, kumpulan ikon, dan kode hasil generate Prisma.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/lib/mock/seed/**",
      "src/icons/**",
      "src/lib/generated/**",
    ],
    rules: {
      "max-lines": ["error", { max: 120, skipBlankLines: true, skipComments: true }],
      "max-len": [
        "error",
        { code: 120, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true },
      ],
      "max-lines-per-function": ["warn", { max: 90, skipBlankLines: true, skipComments: true }],
      "max-statements-per-line": ["error", { max: 1 }],
    },
  },
]);

export default eslintConfig;
