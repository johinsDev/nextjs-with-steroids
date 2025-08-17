// eslint-disable-next-line unicorn/import-style
import { basename } from "node:path";
import { type Readable } from "node:stream";
import { fileURLToPath } from "node:url";

import Macroable from "@poppinss/macroable";
import { SendMailOptions } from "nodemailer";
import { Attachment } from "nodemailer/lib/mailer";

import { AttachmentOptions, MessageInterface, NodeMailerMessage } from "./mail-types";

/**
 * Message is the base class for all mail messages.
 */
export class Message extends Macroable implements MessageInterface {
  /**
   * Reference to the underlying node mailer message
   */
  nodeMailerMessage: NodeMailerMessage = {};

  /**
   * Nodemailer internally mutates the "attachments" object
   * and removes the path property with the contents of
   * the file.
   *
   * Therefore, we need an additional attachment array we can
   * use to searching attachments and writing assertions
   */
  #attachmentsForSearch: Attachment[] = [];

  /**
   * Add recipient as `to`
   */
  to(address: string, name?: string): this {
    this.nodeMailerMessage.to = this.nodeMailerMessage.to || [];
    this.nodeMailerMessage.to.push(name ? { address, name } : address);
    return this;
  }

  /**
   * Check if message is sent to the mentioned address
   */
  hasTo(address: string, name?: string): boolean {
    return this.hasRecipient("to", address, name);
  }

  /**
   * Add `from` name and email
   */
  from(address: string, name?: string): this {
    this.nodeMailerMessage.from = name ? { address, name } : address;
    return this;
  }

  /**
   * Check if message is sent from the mentioned address
   */
  hasFrom(address: string, name?: string): boolean {
    const fromAddress = this.nodeMailerMessage.from;
    if (!fromAddress) {
      return false;
    }

    /**
     * When checking for name and email both
     */
    if (name) {
      if (typeof fromAddress === "string") {
        return false;
      }
      return fromAddress.address === address && fromAddress.name === name;
    }

    /**
     * When checking for just the email
     */
    if (typeof fromAddress === "string") {
      return fromAddress === address;
    }
    return fromAddress.address === address;
  }

  /**
   * Define subject
   */
  subject(message: string): this {
    this.nodeMailerMessage.subject = message;
    return this;
  }

  /**
   * Check if the message has the mentioned subject
   */
  hasSubject(message: string): boolean {
    return !!this.nodeMailerMessage.subject && this.nodeMailerMessage.subject === message;
  }

  /**
   * Check if a given recipient exists for the mentioned
   * email and name.
   */
  hasRecipient(property: "to" | "cc" | "bcc" | "replyTo", address: string, name?: string) {
    const recipients = this.nodeMailerMessage[property];
    if (!recipients) {
      return false;
    }

    /**
     * When checking for name and email both
     */
    if (name) {
      return !!recipients.some((recipient) => {
        if (typeof recipient === "string") {
          return false;
        }
        return recipient.address === address && recipient.name === name;
      });
    }

    /**
     * When checking for just the email
     */
    return !!recipients.some((recipient) => {
      if (typeof recipient === "string") {
        return recipient === address;
      }
      return recipient.address === address;
    });
  }

  /**
   * Compute email html from raw text
   */
  html(content: string): this {
    this.nodeMailerMessage.html = content;
    return this;
  }

  /**
   * Add recipient as `cc`
   */
  cc(addresses: string[]): this;
  cc(addresses: { address: string; name: string }[]): this;
  cc(address: string, name?: string): this;
  cc(addresses: string | string[] | { address: string; name: string }[], name?: string): this {
    this.nodeMailerMessage.cc = this.nodeMailerMessage.cc || [];
    if (typeof addresses === "string") {
      this.nodeMailerMessage.cc.push(name ? { address: addresses, name } : addresses);
    } else {
      for (const address of addresses) {
        this.nodeMailerMessage.cc.push(address);
      }
    }
    return this;
  }

  /**
   * Check if message is sent to the mentioned address
   */
  hasCc(address: string, name?: string): boolean {
    return this.hasRecipient("cc", address, name);
  }

  /**
   * Add recipient as `bcc`
   */
  bcc(addresses: string[]): this;
  bcc(addresses: { address: string; name: string }[]): this;
  bcc(address: string, name?: string): this;
  bcc(addresses: string | string[] | { address: string; name: string }[], name?: string): this {
    this.nodeMailerMessage.bcc = this.nodeMailerMessage.bcc || [];
    if (typeof addresses === "string") {
      this.nodeMailerMessage.bcc.push(name ? { address: addresses, name } : addresses);
    } else {
      for (const address of addresses) {
        this.nodeMailerMessage.bcc.push(address);
      }
    }
    return this;
  }

  /**
   * Check if message is sent to the mentioned address
   */
  hasBcc(address: string, name?: string): boolean {
    return this.hasRecipient("bcc", address, name);
  }

  /**
   * Define custom message id
   */
  messageId(messageId: string): this {
    this.nodeMailerMessage.messageId = messageId;
    return this;
  }

  /**
   * Define replyTo email and name
   */
  replyTo(address: string, name?: string): this {
    this.nodeMailerMessage.replyTo = this.nodeMailerMessage.replyTo || [];
    this.nodeMailerMessage.replyTo.push(name ? { address, name } : address);
    return this;
  }

  /**
   * Check if the mail has the mentioned reply to address
   */
  hasReplyTo(address: string, name?: string): boolean {
    return this.hasRecipient("replyTo", address, name);
  }

  /**
   * Optionally define email envolpe
   */
  envelope(envelope: SendMailOptions["envelope"]): this {
    this.nodeMailerMessage.envelope = envelope;
    return this;
  }

  /**
   * Define contents encoding
   */
  encoding(encoding: string): this {
    this.nodeMailerMessage.encoding = encoding;
    return this;
  }

  /**
   * Define one or attachments
   */
  attach(
    file: string | URL,
    options?: Omit<
      AttachmentOptions,
      "raw" | "content" | "cid" | "path" | "contentTransferEncoding" | "encoding"
    >
  ): this {
    const filePath = typeof file === "string" ? file : fileURLToPath(file);

    this.nodeMailerMessage.attachments = this.nodeMailerMessage.attachments || [];
    this.nodeMailerMessage.attachments.push({
      path: filePath,
      filename: basename(filePath),
      ...options,
    });
    this.#attachmentsForSearch.push({
      path: filePath,
      filename: basename(filePath),
      ...options,
    });

    return this;
  }

  /**
   * Check if a file attachment exists by the mentioned
   * file path or URL.
   */
  hasAttachment(file: string | URL, options?: { filename?: string; cid?: string }): boolean;
  hasAttachment(finder: (attachment: Attachment) => boolean): boolean;
  hasAttachment(
    file: ((attachment: Attachment) => boolean) | string | URL,
    options?: { filename?: string; cid?: string }
  ): boolean {
    const attachments = this.#attachmentsForSearch;

    if (typeof file === "function") {
      return !!attachments.some((element) => file(element));
    }

    const filePath = typeof file === "string" ? file : fileURLToPath(file);
    return !!attachments.some((attachment) => {
      const hasMatchingPath = attachment.path ? String(attachment.path).endsWith(filePath) : false;
      if (!options) {
        return hasMatchingPath;
      }

      if (options.filename && attachment.filename !== options.filename) {
        return false;
      }

      if (options.cid && attachment.cid !== options.cid) {
        return false;
      }

      return true;
    });
  }

  /**
   * Define attachment from raw data
   */
  attachData(
    content: Readable | Buffer,
    options: Omit<
      AttachmentOptions,
      "raw" | "content" | "cid" | "path" | "contentTransferEncoding"
    > & {
      filename: string;
    }
  ): this {
    this.nodeMailerMessage.attachments = this.nodeMailerMessage.attachments || [];
    this.nodeMailerMessage.attachments.push({
      content,
      ...options,
    });

    return this;
  }

  /**
   * Define email prority
   */
  priority(priority: "low" | "normal" | "high"): this {
    this.nodeMailerMessage.priority = priority;
    return this;
  }

  /**
   * Object representation of the message
   */
  toObject(): { message: NodeMailerMessage } {
    return {
      message: this.nodeMailerMessage,
    };
  }

  /**
   * JSON representation of the message
   */
  toJSON(): { message: NodeMailerMessage } {
    return this.toObject();
  }
}
