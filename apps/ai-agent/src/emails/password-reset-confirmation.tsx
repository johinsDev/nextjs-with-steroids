/* eslint-disable import/no-unused-modules */

import { Img, Section, Text } from "@react-email/components";

import { MailLayout } from "@/components/mail/mail-layout";

import { getUrl } from "./get-url";

interface PasswordResetConfirmationEmailProps {
  name?: string;
  time?: string;
  location?: string;
  deviceInfo?: string;
}

export const PasswordResetConfirmationEmail = ({
  name,
  time,
  location,
  deviceInfo,
}: PasswordResetConfirmationEmailProps) => {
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
        <Text className="text-foreground text-base font-medium mb-4">
          Your password was successfully reset
        </Text>
        <Text className="text-muted-foreground text-base leading-relaxed mb-6">
          We&apos;re confirming that your account password was changed on{" "}
          <span className="font-medium">{time}</span>.
        </Text>

        {location && (
          <Text className="text-muted-foreground text-base leading-relaxed mb-2">
            <strong>Location:</strong> {location}
          </Text>
        )}

        {deviceInfo && (
          <Text className="text-muted-foreground text-base leading-relaxed mb-6">
            <strong>Device:</strong> {deviceInfo}
          </Text>
        )}

        <Text className="text-muted-foreground text-base leading-relaxed mb-6">
          If you made this change, you can safely ignore this email. If you didn&apos;t make this
          change, please contact our support team immediately as your account may have been
          compromised.
        </Text>

        <Text className="text-muted-foreground text-base leading-relaxed mb-4">
          To help keep your account secure, you can:
        </Text>

        <ul className="text-muted-foreground text-base leading-relaxed mb-6 text-left max-w-md mx-auto">
          <li className="mb-2">Enable two-factor authentication if you haven&apos;t already</li>
          <li className="mb-2">Use a strong, unique password</li>
          <li className="mb-2">Never share your password with anyone</li>
          <li className="mb-2">Be cautious of phishing attempts</li>
        </ul>

        <Text className="text-muted-foreground text-base leading-relaxed mb-4">
          If you have any questions or concerns, please don&apos;t hesitate to{" "}
          <a href={`${getUrl()}/support`} className="text-primary underline">
            contact our support team
          </a>
          .
        </Text>

        <Text className="text-foreground text-base font-medium mt-6">Best regards,</Text>
        <Text className="text-muted-foreground text-base">The Meet.AI Team</Text>
      </Section>
    </MailLayout>
  );
};

PasswordResetConfirmationEmail.PreviewProps = {
  name: "Alan",
  time: "28 Aug 2025, 10:00 AM",
  location: "San Francisco, CA, United States",
  deviceInfo: "Chrome on Windows 11",
} as PasswordResetConfirmationEmailProps;

export default PasswordResetConfirmationEmail;
