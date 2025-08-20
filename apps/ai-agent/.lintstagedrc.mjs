// .linstagedrc.mjs
import path from "node:path";

// eslint-disable-next-line import/no-anonymous-default-export
export default {
  "*.{js,jsx,ts,tsx}": (filenames) => {
    // Get relative paths from the current working directory
    const cwd = process.cwd();
    let relativePaths = filenames.map((filename) => path.relative(cwd, filename));

    // If we're in a monorepo and paths start with the app directory,
    // remove the app prefix for prettier/tsc since they run in the app context
    const appPrefix = "apps/ai-agent/";
    const toolPaths = relativePaths.map((p) =>
      p.startsWith(appPrefix) ? p.slice(appPrefix.length) : p
    );

    const commands = [];

    // Next.js lint can handle the full relative paths with --file flag
    if (relativePaths.length > 0) {
      commands.push(`next lint --fix ${relativePaths.map((f) => `--file ${f}`).join(" ")}`);
    }

    // Prettier and TypeScript need paths relative to the app directory
    if (toolPaths.length > 0) {
      commands.push(
        `prettier --write ${toolPaths.join(" ")}`,
        `tsc --noEmit ${toolPaths.join(" ")}`
      );
    }

    return commands;
  },
  "*.{json,md}": (filenames) => {
    const cwd = process.cwd();
    let relativePaths = filenames.map((filename) => path.relative(cwd, filename));

    // Remove app prefix for prettier
    const appPrefix = "apps/ai-agent/";
    const toolPaths = relativePaths.map((p) =>
      p.startsWith(appPrefix) ? p.slice(appPrefix.length) : p
    );

    return `prettier --write ${toolPaths.join(" ")}`;
  },
};
