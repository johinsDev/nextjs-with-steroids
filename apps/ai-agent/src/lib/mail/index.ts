import { MailManager } from "./mail-manager";
import { ResendTransport } from "./transports/resend";

export const mailer = new MailManager({
  default: "transactional",
  from: "onboarding@resend.dev",
  replyTo: "support@resend.dev",
  mailers: {
    transactional() {
      const mailer = new ResendTransport({
        apiKey: "re_ha1k7ikh_2WbDueeFz3UK3kGVRXK5aUfo",
      });

      return mailer;
    },
  },
});
