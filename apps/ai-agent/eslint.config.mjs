import path from "node:path";
import { fileURLToPath } from "node:url";

import { FlatCompat } from "@eslint/eslintrc";
import eslintPluginUnicorn from "eslint-plugin-unicorn";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "dist/**",
      "build/**",
      "out/**",
      "node_modules/**",
      "coverage/**",
      ".turbo/**",
      "**/*.d.ts",
      "public/**",
      "*.config.js",
      "*.config.mjs",
      "*.config.ts",
      ".eslintrc.*",
    ],
  },
  // All configs using compat
  ...compat.extends(
    "next/core-web-vitals",
    "next/typescript",
    "plugin:prettier/recommended",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "plugin:@tanstack/query/recommended",
    "turbo"
  ),
  // Unicorn plugin - using flat config
  eslintPluginUnicorn.configs.recommended,

  // Custom rules and settings
  {
    languageOptions: {
      parserOptions: {
        project: true,
        tsconfigRootDir: __dirname,
      },
    },
    settings: {
      // Configure import resolver for TypeScript and Next.js
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
          project: "./tsconfig.json",
        },
        node: {
          extensions: [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"],
        },
      },
      // Define internal packages regex (if using monorepo)
      "import/internal-regex": "^@/",
      // Define external module folders
      "import/external-module-folders": ["node_modules", ".yarn"],
      // Parser settings for TypeScript files
      "import/parsers": {
        "@typescript-eslint/parser": [".ts", ".tsx"],
      },
    },
    rules: {
      "linebreak-style": ["error", "unix"],
      "prettier/prettier": [
        "error",
        {
          endOfLine: "auto",
        },
      ],

      // Unicorn rule overrides for Next.js compatibility
      "unicorn/prevent-abbreviations": "off",
      "unicorn/no-null": "off",
      "unicorn/prefer-module": "off",
      "unicorn/filename-case": [
        "error",
        {
          case: "kebabCase",
          ignore: [
            // Next.js specific files
            String.raw`^(p|P)age\.(js|jsx|ts|tsx)$`,
            String.raw`^(l|L)ayout\.(js|jsx|ts|tsx)$`,
            String.raw`^(l|L)oading\.(js|jsx|ts|tsx)$`,
            String.raw`^(e|E)rror\.(js|jsx|ts|tsx)$`,
            String.raw`^(n|N)ot-(f|F)ound\.(js|jsx|ts|tsx)$`,
            String.raw`^(t|T)emplate\.(js|jsx|ts|tsx)$`,
            String.raw`^_app\.(js|jsx|ts|tsx)$`,
            String.raw`^_document\.(js|jsx|ts|tsx)$`,
            String.raw`^_error\.(js|jsx|ts|tsx)$`,
            // Component patterns
            String.raw`.*\.stories\.(js|jsx|ts|tsx)$`,
            String.raw`.*\.test\.(js|jsx|ts|tsx)$`,
            String.raw`.*\.spec\.(js|jsx|ts|tsx)$`,
            // Config files
            String.raw`next\.config\.(js|ts|mjs)$`,
            String.raw`tailwind\.config\.(js|ts)$`,
            String.raw`postcss\.config\.(js|ts|mjs)$`,
            String.raw`jest\.config\.(js|ts)$`,
            String.raw`vitest\.config\.(js|ts)$`,
            String.raw`playwright\.config\.(js|ts)$`,
            String.raw`eslint\.config\.(js|mjs)$`,
          ],
        },
      ],
      "unicorn/no-array-reduce": "off",
      "unicorn/no-array-for-each": "warn",
      "unicorn/explicit-length-check": "off",
      "unicorn/no-useless-undefined": "off",

      // Import plugin rules
      "import/no-unresolved": [
        "error",
        {
          ignore: ["^@/"], // Ignore Next.js path aliases
        },
      ],
      "import/no-cycle": "error",
      "import/first": "error",
      "import/no-duplicates": "error",
      "import/no-self-import": "error",
      "import/no-named-as-default": "warn",
      "import/no-named-as-default-member": "warn",
      "import/no-mutable-exports": "error",
      // Disable no-unused-modules as it has issues with flat config
      "import/no-unused-modules": [
        "error",
        {
          src: ["./src/**/*.{js,jsx,ts,tsx}"],
          unusedExports: true,
          missingExports: false, // Set to false to avoid the config error
          ignoreExports: ["src/app/**", "*.config.*", "*.d.ts", "src/components/ui/**"],
        },
      ],
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            "parent",
            "sibling",
            "index",
            "object",
            "type",
          ],
          "newlines-between": "always",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
          pathGroups: [
            {
              pattern: "react",
              group: "builtin",
              position: "before",
            },
            {
              pattern: "next",
              group: "builtin",
              position: "before",
            },
            {
              pattern: "next/**",
              group: "builtin",
              position: "before",
            },
            {
              pattern: "@/components/**",
              group: "internal",
              position: "after",
            },
            {
              pattern: "@/lib/**",
              group: "internal",
              position: "after",
            },
            {
              pattern: "@/hooks/**",
              group: "internal",
              position: "after",
            },
            {
              pattern: "@/utils/**",
              group: "internal",
              position: "after",
            },
            {
              pattern: "@/types/**",
              group: "internal",
              position: "after",
            },
            {
              pattern: "@/styles/**",
              group: "internal",
              position: "after",
            },
            {
              pattern: "@/**",
              group: "internal",
              position: "after",
            },
          ],
          pathGroupsExcludedImportTypes: ["react", "next"],
        },
      ],
      "import/no-extraneous-dependencies": [
        "error",
        {
          devDependencies: [
            "**/*.{test,spec,stories}.{js,ts,jsx,tsx}",
            "**/*.config.{js,ts,mjs}",
            "**/.*.{js,mjs,cjs}",
            "**/{__tests__,__mocks__,test,tests,scripts,e2e}/**",
            "**/setup-tests.{js,ts}",
          ],
        },
      ],

      // Additional import rules for better code quality
      "import/newline-after-import": ["error", { count: 1 }],
      "import/no-anonymous-default-export": "warn",
      "import/no-webpack-loader-syntax": "error",
    },
  },

  {
    files: [".linstagedrc.mjs", "*.config.{js,mjs,ts}", ".*.{js,mjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        project: null,
      },
    },
  },
];

export default eslintConfig;
