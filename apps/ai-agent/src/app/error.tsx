"use client";

import { usePathname } from "next/navigation";

import { LogLevel } from "@logtail/next";

import { useLogger } from "@/lib/logger/use-logger";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  const pathname = usePathname();
  const log = useLogger({ source: "error.tsx" });
  const status = error.message == "Invalid URL" ? 404 : 500;

  log.logHttpRequest(
    LogLevel.error,
    error.message,
    {
      host: globalThis.location.href,
      path: pathname,
      statusCode: status,
    },
    {
      error: error.name,
      cause: error.cause,
      stack: error.stack,
      digest: error.digest,
    }
  );

  return (
    <div className="p-8">
      Ops! An Error has occurred:{" "}
      <p className="text-red-400 px-8 py-2 text-lg">`{error.message}`</p>
      <div className="w-1/3 mt-8">{/* TODO: add a table with the error details */}</div>
    </div>
  );
}
