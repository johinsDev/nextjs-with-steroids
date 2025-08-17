import { useLogger as useBetterStackLogger } from "@logtail/next";

import { authClient } from "../auth-client";

const getSessionId = () => {
  if (globalThis.window === undefined) return null;

  let sessionId = sessionStorage.getItem("app_session_id");
  if (!sessionId) {
    sessionId = generateSessionId();
    sessionStorage.setItem("app_session_id", sessionId);
  }
  return sessionId;
};

function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export const useLogger = (options?: Parameters<typeof useBetterStackLogger>[0]) => {
  const requestId = generateRequestId();

  const sessionId = getSessionId();

  const { data } = authClient.useSession();

  return useBetterStackLogger(options).with({
    requestId,
    sessionId,
    timestamp: new Date().toISOString(),
    userId: data?.user?.id,
    session: data?.session?.id,
    url: globalThis.window === undefined ? undefined : globalThis.location.pathname,
    userAgent: globalThis.window === undefined ? undefined : navigator.userAgent,
    viewport:
      globalThis.window === undefined
        ? undefined
        : {
            width: window.innerWidth,
            height: window.innerHeight,
          },
  });
};
