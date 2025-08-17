/* eslint-disable import/no-unused-modules */
import { Button, Img, Link, Section, Text } from "@react-email/components";

import { MailLayout } from "@/components/mail/mail-layout";

import { getUrl } from "./get-url";

interface ResetPasswordEmailProps {
  name?: string;
  link?: string;
}

export const ResetPasswordEmail = ({ name, link }: ResetPasswordEmailProps) => {
  return (
    <MailLayout withTailwind>
      <Img
        src={`${getUrl()}/logo.svg`}
        width="40"
        height="40"
        alt="Logo"
        className="mx-auto mb-6"
      />
      <Section className="text-center">
        <Text className="text-foreground text-lg font-medium mb-4">Hi {name},</Text>
        <Text className="text-muted-foreground text-base leading-relaxed mb-6">
          Someone recently requested a password change for your account. If this was you, you can
          set a new password here:
        </Text>
        <Button
          href={link}
          className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium text-base no-underline inline-block"
        >
          Reset password
        </Button>
        <Text className="text-muted-foreground text-base leading-relaxed mt-6 mb-4">
          If you don&apos;t want to change your password or didn&apos;t request this, just ignore
          and delete this message.
        </Text>
        <Text className="text-muted-foreground text-base leading-relaxed">
          To keep your account secure, please don&apos;t forward this email to anyone. See our Help
          Center for{" "}
          <Link href={link} className="text-primary underline">
            more security tips.
          </Link>
        </Text>
        <Text className="text-foreground text-base font-medium mt-6">Best regards,</Text>
      </Section>
    </MailLayout>
  );
};

ResetPasswordEmail.PreviewProps = {
  name: "Alan",
  link: "https://example.com/reset-password",
} as ResetPasswordEmailProps;

export default ResetPasswordEmail;
