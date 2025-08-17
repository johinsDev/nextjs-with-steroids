module.exports = {
  // Run prettier on all staged files
  "*": ["prettier --write --ignore-unknown"],

  // Run type checking on staged TypeScript files
  "**/*.{ts,tsx}": () => "bun run check-types",

  // Run linting on staged files
  "**/*.{ts,tsx,js,jsx}": () => "bun run lint",
};
