import { headers } from "next/headers";

import { auth } from "../auth";

import { createServerLogger } from "./server";

export async function createAuthLogger(source: string, request?: Request | Headers | undefined) {
  const logger = createServerLogger(source, request ?? (await headers()));

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return logger.with({ userId: session?.user?.id, session: session?.session?.id });
}
