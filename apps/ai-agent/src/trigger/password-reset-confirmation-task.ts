import { task } from "@trigger.dev/sdk/v3";

import { mailer } from "@/lib/mail";

import { PasswordResetConfirmation } from "@/modules/auth/emails/password-reset-confirmation-email";

interface Payload {
  email: string;
  name: string;
  timestamp?: string;
  location?: string;
  deviceInfo?: string;
}

export const passwordResetConfirmationTask = task({
  id: "password-reset-confirmation",
  maxDuration: 300,
  async onFailure(payload, error) {
    console.error("Failed to send password reset confirmation email:", error);
  },
  run: async (payload: Payload) => {
    const mail = new PasswordResetConfirmation({
      email: payload.email,
      name: payload.name,
      timestamp: payload.timestamp,
      location: payload.location,
      deviceInfo: payload.deviceInfo,
    });

    await mailer.send(mail);

    return {
      message: `Password reset confirmation email sent to user ${payload.email}`,
    };
  },
});
