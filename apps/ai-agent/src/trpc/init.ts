/* eslint-disable import/no-unused-modules */
import { cache } from "react";

import { headers } from "next/headers";

import { initTRPC, TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import superjson from "superjson";
import { treeifyError, ZodError } from "zod";

import { auth } from "@/lib/auth";
import { createAuthLogger } from "@/lib/logger/log-auth";
import { ratelimit } from "@/lib/ratelimit";

import { db } from "@/db";
import { user as userSchema } from "@/db/schema";

import { env } from "../env";

export const createTRPCContext = cache(async () => {
  const heads = new Headers(await headers());

  heads.set("x-trpc-source", "rsc");

  const session = await auth.api.getSession({
    headers: heads,
  });

  return {
    session,
    sessionId: session?.session.id,
    userId: session?.session.userId,
  };
});

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError: error.cause instanceof ZodError ? treeifyError(error.cause) : null,
      },
    };
  },
});

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

const timingMiddleware = t.middleware(async ({ next, path }) => {
  if (env.NODE_ENV === "development") {
    return next();
  }

  const log = await createAuthLogger("trpc.timing");

  const start = Date.now();

  const result = await next();

  const end = Date.now();

  log.info(`[TRPC] ${path} took ${end - start}ms to execute`);

  return result;
});

export const publicProcedure = t.procedure.use(timingMiddleware);

export const protectedProcedure = t.procedure.use(timingMiddleware).use(async (opt) => {
  const { ctx } = opt;

  if (!ctx.userId) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Unauthorized",
    });
  }

  const [user] = await db.select().from(userSchema).limit(1).where(eq(userSchema.id, ctx.userId));

  if (!user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Unauthorized",
    });
  }

  const { success } = await ratelimit.limit(ctx.userId);

  if (!success) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "User has sent too many requests",
    });
  }

  return opt.next({
    ...opt,
    ctx: {
      ...ctx,
      user,
    },
  });
});
