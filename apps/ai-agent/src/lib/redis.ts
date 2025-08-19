// lib/cache.ts
import { Redis } from "@upstash/redis";

import { env } from "../env";

const baseRedis = new Redis({
  token: env.UPSTASH_REDIS_REST_TOKEN,
  url: env.UPSTASH_REDIS_REST_URL,
});

class RedisClient {
  private readonly client: Redis;
  private readonly prefix: string;

  constructor(client: Redis, prefix?: string) {
    this.client = client;
    this.prefix = prefix || this.generatePrefix();
  }

  private generatePrefix(): string {
    const env = process.env.VERCEL_ENV || "development";
    const prNumber = process.env.VERCEL_GIT_PULL_REQUEST_ID;

    if (env === "preview" && prNumber) {
      return `preview:pr-${prNumber}:`;
    }

    if (env === "development") {
      return "dev:";
    }

    return "";
  }

  private addPrefix(key: string): string {
    return `${this.prefix}${key}`;
  }

  private removePrefix(key: string): string {
    return key.startsWith(this.prefix) ? key.slice(this.prefix.length) : key;
  }

  private createProxy() {
    return new Proxy(this.client, {
      get(target, prop) {
        if (typeof prop === "string" && typeof target.client[prop] === "function") {
          return (...args: Parameters<(typeof baseRedis)[typeof prop]>) => {
            if (args.length > 0 && typeof args[0] === "string") {
              args[0] = target.addPrefix(args[0]);
            }

            // Para métodos como del que aceptan múltiples keys
            if (prop === "del" && args.length > 0) {
              args = args.map((key: string) => target.addPrefix(key));
            }

            return target.client[prop](...args);
          };
        }

        return target[prop];
      },
    });
  }

  async clearNamespace() {
    const keys = await this.client.keys(`${this.prefix}*`);
    if (keys.length > 0) {
      return this.client.del(...keys);
    }
  }

  getPrefix() {
    return this.prefix;
  }

  getClient() {
    return this.createProxy();
  }
}

const redis = new RedisClient(baseRedis);

redis.getClient().get("test");
