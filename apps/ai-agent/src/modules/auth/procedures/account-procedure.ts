import bcrypt from "bcrypt";
import { and, eq, gt, inArray, isNotNull, ne } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";

import { db } from "@/db";
import { account, session, user } from "@/db/schema";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "@/trpc/init";

import { setPasswordSchema } from "../schemas/set-password-schema";

export const accountProcedure = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx: { user } }) => {
    return db.select().from(account).where(eq(account.userId, user.id)).limit(100).offset(0);
  }),
  userHasPassword: protectedProcedure.query(async ({ ctx: { user } }) => {
    const userAccount = await db
      .select()
      .from(account)
      .where(and(eq(account.userId, user.id), eq(account.providerId, "credential")))
      .limit(1);

    return !!userAccount?.[0] && userAccount[0].password !== null;
  }),
  setPassword: protectedProcedure
    .input(setPasswordSchema)
    .mutation(async ({ ctx: { user, session: currentSession }, input }) => {
      const revokeOtherSessions = input.revokeOtherSessions ?? false;

      const userAccount = await db
        .select()
        .from(account)
        .where(and(eq(account.userId, user.id), eq(account.providerId, "credential")))
        .limit(1);

      if (!!userAccount?.[0] && userAccount[0].password !== null) {
        throw new Error("User already has a password");
      }

      // hash password
      const hashedPassword = await bcrypt.hash(input.newPassword, 10);

      // create an account credential
      await db.insert(account).values({
        id: nanoid(),
        userId: user.id,
        password: hashedPassword,
        accountId: nanoid(),
        providerId: "credential",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      if (revokeOtherSessions) {
        const activeSessions = await db
          .select()
          .from(session)
          .where(
            and(
              eq(session.userId, user.id),
              isNotNull(session.expiresAt),
              gt(session.expiresAt, new Date()),
              ne(session.id, currentSession!.session.id)
            )
          );

        await db
          .update(session)
          .set({ expiresAt: new Date() })
          .where(
            inArray(
              session.id,
              activeSessions.map((s) => s.id)
            )
          );
      }

      return {
        success: true,
      };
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
