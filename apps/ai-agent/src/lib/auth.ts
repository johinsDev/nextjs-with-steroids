import bcrypt from "bcrypt";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import {
  account as accountSchema,
  session,
  twoFactor as twoFactorSchema,
  user,
  verification,
} from "@/db/schema";
import { env } from "@/env";
import { passwordResetConfirmationTask } from "@/trigger/password-reset-confirmation-task";
import { resetPasswordTask } from "@/trigger/reset-password-task";

import { getLocationFromIP, validateIP } from "./ip";
import { createServerLogger } from "./logger/server";
import { redis } from "./redis";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      account: accountSchema,
      session,
      verification,
      twoFactor: twoFactorSchema,
    },
  }),
  session: {
    additionalFields: {
      location: {
        type: "string",
        input: false,
        returned: true,
      },
    },
  },
  user: {
    deleteUser: {
      enabled: true,
    },
  },
  databaseHooks: {
    account: {
      create: {
        async after(account) {
          const cachedUser = (await redis.get(`${account.providerId}:${account.accountId}`)) as {
            email: string;
          };

          if (!cachedUser) {
            return;
          }

          await db
            .update(accountSchema)
            .set({
              email: cachedUser.email,
            })
            .where(eq(accountSchema.id, account.id));

          await redis.del(`${account.providerId}:${account.accountId}`);
        },
      },
    },
    session: {
      create: {
        async before(session) {
          return {
            data: {
              ...session,
              location: validateIP(session.ipAddress).isValid
                ? JSON.stringify(await getLocationFromIP(session.ipAddress))
                : null,
            },
          };
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      mapProfileToUser: async (user) => {
        redis.set(`google:${user.sub}`, user, {
          ex: 60 * 60 * 24, // 24 hours
        });

        return user;
      },
    },
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      mapProfileToUser: async (user) => {
        redis.set(`github:${user.id}`, user, {
          ex: 60 * 60 * 24, // 24 hours
        });

        return user;
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
    password: {
      hash(password) {
        return bcrypt.hash(password, 10);
      },
      verify: async ({ password, hash }) => {
        return bcrypt.compare(password, hash);
      },
    },
    onPasswordReset: async ({ user }, request) => {
      const log = createServerLogger("auth.onPasswordReset", request);

      const ipAddress = request?.headers.get("x-forwarded-for");
      const userAgent = request?.headers.get("user-agent");

      try {
        await passwordResetConfirmationTask.trigger({
          email: user.email,
          name: user.name,
          timestamp: new Date().toISOString(),
          location: validateIP(ipAddress).isValid
            ? JSON.stringify(await getLocationFromIP(ipAddress))
            : undefined,
          deviceInfo: userAgent ?? undefined,
        });

        log.info("Reset password task triggered", { user });
      } catch (error) {
        log.error("Error triggering reset password task", { error });
      }
    },
    async sendResetPassword(data, request) {
      const log = createServerLogger("auth", request);

      try {
        await resetPasswordTask.trigger({
          email: data.user.email,
          url: data.url,
          name: data.user.name,
        });

        log.info("Reset password task triggered", data);
      } catch (error) {
        log.error("Error triggering reset password task", { error });
      }
    },
  },
  plugins: [nextCookies(), twoFactor({})],
});

// TODO: email verification
// TODO: two factor authentication
// TODO: nickname auth
// TODO: profile update including avatar or email, image transformation integration
// TODO: ci-cd pipeline

// TODO: Notifications service email
// TODO sms wrapper
// TODO wathsapp wrapper
// TODO push wrapper
// TODO webpush wrapper
// TODO stacl channel
// TODO hooks
// TODO ai sdk
// TODO langchain
// TODO melisearch
// TODO stripe
// TODO vector database
// TODO dockerizar
// TODO fake email, local storage (all services locally)
// NEXT intl or localization
// blog? custom or sanity integration or strapi?
// sitemap generation, robots.txt

// TODO playwright
// TODO: storybook
// TDODO vitest
// TODO socket io

// TODO: segment tracking service
// TODO ab test service
// TODO sentry integration
// TODO: password validation leaks, or same history current password
