import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { account, user } from "@/db/schema";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/trpc/init";

export const accountProcedure = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx: { user } }) => {
    return db.select().from(account).where(eq(account.userId, user.id)).limit(100).offset(0);
  }),
  checkEmail: publicProcedure
    .input(
      z.object({
        email: z.email(),
      })
    )
    .mutation(async ({ input }) => {
      // check if email exists
      const email = await db
        .select({
          email: user.email,
        })
        .from(user)
        .where(eq(user.email, input.email))
        .limit(1);

      if (!email?.[0]?.email) {
        throw new Error("Email not found");
      }
      return {
        email: email[0].email,
      };
    }),
});
