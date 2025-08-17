import { mailSendingTask, mailSentTask } from "@/trigger/mail-task";

import { BaseMail } from "./base-mail";
import {
  MailerConfig,
  MailerContract,
  MailTransportContract,
  MessageComposeCallback,
  NodeMailerMessage,
} from "./mail-types";
import { Message } from "./message";

export class Mailer<Transport extends MailTransportContract> implements MailerContract<Transport> {
  constructor(
    public name: string,
    public transport: Transport,
    public config: MailerConfig = {}
  ) {}

  /**
   * Sends a compiled email using the underlying transport
   */
  async sendCompiled(
    mail: { message: NodeMailerMessage },
    sendConfig?: unknown
  ): Promise<Awaited<ReturnType<Transport["send"]>>> {
    /**
     * Use the global from address when no from address
     * is defined on the mail
     */
    if (!mail.message.from && this.config.from) {
      mail.message.from = this.config.from;
    }

    /**
     * Use the global from address when no from address
     * is defined on the mail
     */
    if (!mail.message.replyTo && this.config.replyTo) {
      mail.message.replyTo = [this.config.replyTo];
    }

    /**
     * Notify, about to send the email
     */
    mailSendingTask.trigger({
      ...mail,
      mailerName: this.name,
    });

    /**
     * Send the message using the transport
     */
    console.debug('sending email, subject "%s"', mail.message.subject);
    const response = await this.transport.send(mail.message, sendConfig);
    console.debug('email sent, message id "%s"', response.messageId);

    /**
     * Notify, email has been sent
     */
    mailSentTask.trigger({
      ...mail,
      mailerName: this.name,
      response,
    });

    return response as Awaited<ReturnType<Transport["send"]>>;
  }

  /**
   * Sends email
   */
  async send(
    callbackOrMail: MessageComposeCallback | BaseMail,
    config?: Parameters<Transport["send"]>[1]
  ): Promise<Awaited<ReturnType<Transport["send"]>>> {
    if (callbackOrMail instanceof BaseMail) {
      return callbackOrMail.send(this, config);
    }

    const message = new Message();

    /**
     * Set the default from address, the user can override it
     * inside the callback
     */
    if (this.config.from) {
      if (typeof this.config.from === "string") {
        message.from(this.config.from);
      } else {
        message.from(this.config.from.address, this.config.from.name);
      }
    }

    /**
     * Invoke callback to configure the mail message
     */
    await callbackOrMail(message);

    /**
     * Compile the message to an object
     */
    const compiledMessage = message.toObject();
    return this.sendCompiled(compiledMessage, config);
  }

  /**
   * Invokes `close` method on the transport
   */
  async close() {
    await this.transport.close?.();
  }
}
