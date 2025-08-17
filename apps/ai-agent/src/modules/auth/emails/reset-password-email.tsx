import { render } from "@react-email/components";

import { BaseMail } from "@/lib/mail/base-mail";

import { ResetPasswordEmail } from "@/emails/reset-password";

interface ResetPasswordEmailProps {
  name: string;
  email: string;
  url: string;
}

export class ResetPassword extends BaseMail {
  from = "ai-agent@resend.dev";

  constructor(private readonly user: ResetPasswordEmailProps) {
    super();
  }

  async prepare() {
    this.to(this.user.email);
    this.message.subject("Reset your password");
    this.message.html(
      await render(ResetPasswordEmail({ name: this.user.name, link: this.user.url }))
    );
  }
}
