import { Exception } from "@poppinss/utils/exception";

import {
  MailerConfig,
  MailManagerTransportFactory,
  MailTransportContract,
  MessageComposeCallback,
} from "./mail-types";
import { Mailer } from "./mailer";

import type { BaseMail } from "./base-mail";

class RuntimeException extends Exception {
  static code = "E_RUNTIME_EXCEPTION";
  static status = 500;
}

/**
 * Mail manager exposes the API to configure multiple mailers, manage
 * their lifecycle and switch between them.
 */
export class MailManager<KnownMailers extends Record<string, MailManagerTransportFactory>> {
  /**
   * Cache of mailers
   */
  #mailersCache: Partial<Record<keyof KnownMailers, Mailer<MailTransportContract>>> = {};

  /**
   * Reference to the fake mailer (if any)
   */
  // #fakeMailer?: FakeMailer;

  constructor(
    public config: MailerConfig & {
      default: keyof KnownMailers;
      mailers: KnownMailers;
    }
  ) {}

  /**
   * Get the default mailer
   */
  get defaultMailer() {
    return this.config.default;
  }

  /**
   * Get the mailer by name
   */
  getMailer(name: keyof KnownMailers) {
    return this.config.mailers[name];
  }

  /**
   * Send email using the default mailer
   */
  send(callbackOrMail: MessageComposeCallback | BaseMail, config?: unknown) {
    return this.use().send(callbackOrMail, config);
  }

  /**
   * Create/use an instance of a known mailer. The mailer
   * instances are cached for the lifecycle of the process
   */
  use<K extends keyof KnownMailers>(mailerName?: K): Mailer<ReturnType<KnownMailers[K]>> {
    const mailerToUse: keyof KnownMailers | undefined = mailerName || this.config.default;

    if (!mailerToUse) {
      throw new RuntimeException(
        "Cannot create mailer instance. No default mailer is defined in the config"
      );
    }
    if (!this.config.mailers[mailerToUse]) {
      throw new RuntimeException(
        `Unknown mailer "${String(mailerToUse)}". Make sure it is configured inside the config file`
      );
    }

    // /**
    //  * Return fake mailer if one exists
    //  */
    // if (this.#fakeMailer) {
    //   return this.#fakeMailer as unknown as Mailer<ReturnType<KnownMailers[K]>>;
    // }

    /**
     * Use cached copy if exists
     */
    const cachedMailer = this.#mailersCache[mailerToUse];
    if (cachedMailer) {
      console.debug('using mailer from cache. name: "%s"', cachedMailer);
      return cachedMailer as Mailer<ReturnType<KnownMailers[K]>>;
    }

    /**
     * Create transport instance using the factory
     */
    const transportFactory = this.config.mailers[mailerToUse];

    /**
     * Create mailer instance with the transport
     */
    console.debug('creating mailer transport. name: "%s"', mailerToUse);
    const mailer = new Mailer(mailerToUse as string, transportFactory(), this.config);

    /**
     * Cache it
     */
    this.#mailersCache[mailerToUse] = mailer;

    return mailer as Mailer<ReturnType<KnownMailers[K]>>;
  }

  /**
   * Turn on fake mode. After this all calls to "mail.use" will
   * return an instance of the fake mailer
   */
  // fake(): FakeMailer {
  //   this.restore();

  //   console.debug("creating fake mailer");
  //   this.#fakeMailer = new FakeMailer("fake", this.#emitter, this.config);
  //   return this.#fakeMailer;
  // }

  /**
   * Turn off fake mode and restore normal behavior
   */
  restore() {
    // if (this.#fakeMailer) {
    //   this.#fakeMailer.close();
    //   this.#fakeMailer = undefined;
    //   console.debug("restoring mailer fake");
    // }
  }

  /**
   * Clear mailer from cache and close its transport
   */
  async close<K extends keyof KnownMailers>(mailerName: K) {
    const mailer = this.#mailersCache[mailerName]!;
    if (mailer) {
      console.debug("closing mailer %s", mailerName);
      await mailer.close();
      delete this.#mailersCache[mailerName];
    }
  }

  /**
   * Clear all mailers from cache and close their transports
   */
  async closeAll() {
    await Promise.all(Object.keys(this.#mailersCache).map((mailerName) => this.close(mailerName)));
  }
}

// TODO support fake transport
