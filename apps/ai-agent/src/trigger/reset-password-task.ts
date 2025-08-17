import { task } from "@trigger.dev/sdk/v3";

import { mailer } from "@/lib/mail";

import { ResetPassword } from "@/modules/auth/emails/reset-password-email";

interface Payload {
  email: string;
  url: string;
  name: string;
}

export const resetPasswordTask = task({
  id: "reset-password",
  maxDuration: 300,
  async onFailure(payload, error) {
    // TODO: report to Sentry
    console.error(error);
  },
  run: async (payload: Payload) => {
    const mail = new ResetPassword({
      name: payload.name,
      // email: data.user.email,
      email: "test@resend.dev",
      url: payload.url,
    });

    await mailer.send(mail);

    return {
      message: `Reset password email sent to user ${payload.email}`,
    };
  },
});
