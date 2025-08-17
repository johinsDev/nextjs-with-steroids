/* eslint-disable @typescript-eslint/no-explicit-any */
import { MailerContract, Recipient } from "./mail-types";
import { Message } from "./message";

export abstract class BaseMail {
  /**
   * A flag to track if the message has been built
   */
  protected built: boolean = false;

  /**
   * A flag to track if the mail templates have been rendered
   */
  protected renderedTemplates: boolean = false;

  /**
   * Reference to the mail message object
   */
  message = new Message();

  /**
   * Define the email subject
   */
  subject?: string;

  /**
   * Define the from address for the email
   */
  from?: Recipient;

  /**
   * Define the replyTo email address
   */
  replyTo?: Recipient;

  /**
   * Defines the subject on the message using the mail
   * class subject property
   */
  protected defineSubject() {
    if (this.subject) {
      this.message.subject(this.subject);
    }
  }

  /**
   * Defines the from on the message using the mail
   * class from property
   */
  protected defineSender() {
    if (this.from) {
      if (typeof this.from === "string") {
        this.message.from(this.from);
      } else {
        this.message.from(this.from.address, this.from.name);
      }
    }

    if (this.replyTo) {
      if (typeof this.replyTo === "string") {
        this.message.replyTo(this.replyTo);
      } else {
        this.message.replyTo(this.replyTo.address, this.replyTo.name);
      }
    }
  }

  /**
   * Defines the to on the message using the mail
   * class to property
   */
  to(address: string, name?: string) {
    this.message.to(address, name);
    return this;
  }

  /**
   * Prepares the email message
   */
  abstract prepare(): void | Promise<void>;

  /**
   * Builds the mail message for sending it
   */
  async build(): Promise<void> {
    if (this.built) {
      return;
    }

    this.built = true;
    this.defineSubject();
    this.defineSender();
    await this.prepare();
  }

  /**
   * Sends the mail
   */
  async send<T extends MailerContract<any>>(
    mailer: T,
    config?: Parameters<T["send"]>[1]
  ): Promise<Awaited<ReturnType<T["transport"]["send"]>>> {
    await this.build();
    return mailer.sendCompiled(this.message.toObject(), config);
  }
}
