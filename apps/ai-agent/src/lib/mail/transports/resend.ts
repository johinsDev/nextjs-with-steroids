import { SendMailOptions } from "nodemailer";
import { CreateEmailRequestOptions, Resend } from "resend";

import { MailResponse } from "../mail-response";
import { MailTransportContract, NodeMailerMessage, Recipient, ResendConfig } from "../mail-types";

const parseRecipient = (recipient: Recipient) => {
  if (typeof recipient === "string") {
    return recipient;
  }

  return `${recipient.name} <${recipient.address}>`;
};

const parseRecipients = (recipients: Recipient[]) => {
  return recipients.map((element) => parseRecipient(element));
};

const parseHtml = (html: SendMailOptions["html"]) => {
  if (typeof html === "string") {
    return html;
  }

  return "";
};

export class ResendTransport implements MailTransportContract {
  private readonly resend: Resend;

  constructor(private readonly config: ResendConfig) {
    this.resend = new Resend(config.apiKey);
  }

  async send(message: NodeMailerMessage, config?: CreateEmailRequestOptions) {
    if (!message.from) {
      throw new Error("From address is required");
    }

    if (!message.to) {
      throw new Error("To address is required");
    }

    const { data, error } = await this.resend.emails.send(
      {
        from: parseRecipient(message.from),
        to: parseRecipients(message.to),
        subject: message.subject ?? "",
        html: parseHtml(message.html),
        bcc: parseRecipients(message.bcc ?? []),
        cc: parseRecipients(message.cc ?? []),
        replyTo: parseRecipients(message.replyTo ?? []),
        attachments: message.attachments?.map((attachment) => ({
          content: attachment.content as string,
          filename: attachment.filename as string,
          path: attachment.path as string | undefined,
        })),
      },
      config
    );

    if (error) {
      // TODO: create exception for every resend error
      throw new Error((error as unknown as { error: string }).error);
    }

    return new MailResponse(
      data?.id,
      {
        from: parseRecipient(message.from),
        to: parseRecipients(message.to),
      },
      data
    );
  }
}
