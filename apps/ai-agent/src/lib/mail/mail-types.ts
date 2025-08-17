import type { SendMailOptions } from "nodemailer";
import type MimeNode from "nodemailer/lib/mime-node/index.js";
// eslint-disable-next-line import/order
import type { BaseMail } from "./base-mail";

/**
 * Available calendar event methods
 */
type CalendarEventMethod =
  | "PUBLISH"
  | "REQUEST"
  | "REPLY"
  | "ADD"
  | "CANCEL"
  | "REFRESH"
  | "COUNTER"
  | "DECLINECOUNTER";

/**
 * Event options accepted by the icalEvent* methods
 */
type CalendarEventOptions = {
  method?: CalendarEventMethod;
  filename?: string;
  encoding?: string;
};

/**
 * Shape of the recipient
 */
export type Recipient = { address: string; name: string } | string;

/**
 * Message node is compatible with nodemailer `sendMail` method
 */
export type NodeMailerMessage = {
  from?: Recipient;
  to?: Recipient[];
  cc?: Recipient[];
  bcc?: Recipient[];
  replyTo?: Recipient[];
  messageId?: SendMailOptions["messageId"];
  subject?: SendMailOptions["subject"];
  inReplyTo?: SendMailOptions["inReplyTo"];
  references?: SendMailOptions["references"];
  encoding?: SendMailOptions["encoding"];
  priority?: SendMailOptions["priority"];
  envelope?: SendMailOptions["envelope"];
  list?: SendMailOptions["list"];
  icalEvent?: CalendarEventOptions & {
    content?: string;
    path?: string;
    href?: string;
  };
  attachments?: SendMailOptions["attachments"];
  headers?: SendMailOptions["headers"];
  html?: SendMailOptions["html"];
  text?: SendMailOptions["text"];
  watch?: SendMailOptions["watchHtml"];
};

/*
|--------------------------------------------------------------------------
| Transports Interface
|--------------------------------------------------------------------------
*/

export type ResponseEnvelope = MimeNode.Envelope;

/**
 * Shape of the mail transport. Each transport must adhere to
 * this interface
 */
export interface MailTransportContract {
  /**
   * Send email
   */
  send(message: NodeMailerMessage, config?: unknown): Promise<MailResponseType<unknown>>;

  /**
   * Cleanup transport long-lived connections
   */
  close?(): void | Promise<void>;
}

/**
 * Shape of the callback passed to the `send` method to compose the
 * message
 */
export type MessageComposeCallback = (message: MessageInterface) => void | Promise<void>;

/**
 * Factory function to lazily initiate a transport
 */
export type MailManagerTransportFactory = () => MailTransportContract;

export type MailerConfig = {
  /**
   * Define a global email address to always use when
   * sending emails
   */
  from?: Recipient;

  /**
   * Define a global replyTo email address to always use
   * when sending emails
   */
  replyTo?: Recipient;

  /**
   * Global data to share with email templates when rendering
   * them using the template engine.
   */
  globals?: Record<string, unknown>;
};

/*
|--------------------------------------------------------------------------
| Resend Config
|--------------------------------------------------------------------------
*/

export type ResendConfig = {
  apiKey: string;
};

export interface MailResponseType<T = undefined> {
  messageId: string;
  envelope: ResponseEnvelope;
  original: T;
}

export interface MessageInterface {
  to(address: string, name?: string): this;
  from(address: string, name?: string): this;
  subject(message: string): this;
  html(content: string): this;
}

/**
 * Attachment options accepted by the attachment
 * methods.
 */
export type AttachmentOptions = Exclude<SendMailOptions["attachments"], undefined>[number];

/**
 * Mailer contract represents a mailer that can be used to send emails
 */
export interface MailerContract<Transport extends MailTransportContract> {
  name: string;

  /**
   * Reference to the underlying transport
   */
  transport: Transport;

  /**
   * Sends a compiled email using the underlying transport
   */
  sendCompiled(
    mail: { message: NodeMailerMessage },
    sendConfig?: unknown
  ): Promise<Awaited<ReturnType<Transport["send"]>>>;

  /**
   * Sends email
   */
  send(
    callbackOrMail: MessageComposeCallback | BaseMail,
    config?: Parameters<Transport["send"]>[1]
  ): Promise<Awaited<ReturnType<Transport["send"]>>>;

  /**
   * Invokes `close` method on the transport
   */
  close(): Promise<void>;
}
