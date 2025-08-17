import { MailResponseType, ResponseEnvelope } from "./mail-types";

/**
 * MailResponse represents a consistent response object returned
 * by all the mail transports
 */
export class MailResponse<T = undefined> implements MailResponseType<T> {
  constructor(
    public messageId: string,
    public envelope: ResponseEnvelope,
    public original: T
  ) {}
}
