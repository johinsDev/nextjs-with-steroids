import { render } from "@react-email/components";

import { formatDateTime } from "@/lib/date";
import { BaseMail } from "@/lib/mail/base-mail";

import { PasswordResetConfirmationEmail } from "@/emails/password-reset-confirmation";

interface PasswordResetConfirmationEmailProps {
  name: string;
  email: string;
  timestamp?: string;
  location?: string;
  deviceInfo?: string;
}

export class PasswordResetConfirmation extends BaseMail {
  from = "ai-agent@resend.dev";

  constructor(private readonly user: PasswordResetConfirmationEmailProps) {
    super();
  }

  async prepare() {
    this.to(this.user.email);
    this.message.subject("Your password was successfully reset");
    this.message.html(
      await render(
        PasswordResetConfirmationEmail({
          name: this.user.name,
          time: formatDateTime(this.user.timestamp),
          location: this.user.location,
          deviceInfo: this.user.deviceInfo,
        })
      )
    );
  }
}
