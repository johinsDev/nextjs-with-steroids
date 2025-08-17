/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest } from "next/server";

import { Logger as BetterStackLogger, LoggerConfig } from "@logtail/next";
import { getSessionCookie } from "better-auth/cookies";

function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getPath(request?: Request | Headers | undefined) {
  const path = request instanceof Request ? request.url.split("?")[0].split("/").pop() : undefined;

  return path;
}

export function createServerLogger(
  source: string,
  request?: Request | Headers | undefined,
  options?: LoggerConfig
) {
  const requestId = generateRequestId();

  const headers = request instanceof Request ? request.headers : new Headers(request);

  const sessionCookie = headers ? getSessionCookie(headers) : undefined;

  const baseContext = {
    requestId,
    method: request instanceof Request ? request.method : undefined,
    path: getPath(request),
    ip: headers.get("x-forwarded-for") || headers.get("x-real-ip"),
    userAgent: headers.get("user-agent"),
    referer: headers.get("referer"),
    session: sessionCookie?.split(".")[0],
  };

  const logger = new BetterStackLogger({ source, ...options }).with(baseContext);

  return {
    info: (message: string, data: any = {}) => {
      return logger.info(message, data);
    },

    error: (message: string, data: any = {}) => {
      return logger.error(message, data);
    },

    warn: (message: string, data: any = {}) => {
      return logger.warn(message, data);
    },

    debug: (message: string, data: any = {}) => {
      return logger.debug(message, data);
    },

    flush: () => {
      return logger.flush();
    },
    middleware: (req: NextRequest, options?: any) => logger.middleware(req, options),

    getContext: () => baseContext,

    with: (context: Record<string, any>) => {
      return logger.with({ ...baseContext, ...context });
    },
  };
}
