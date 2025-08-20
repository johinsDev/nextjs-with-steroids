import { GetObjectCommandInput, PutObjectCommandInput, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import string from "@poppinss/utils/string";
import { DriveManager } from "flydrive";
import { S3Driver } from "flydrive/drivers/s3";
import { SignedURLOptions } from "flydrive/types";

import { env } from "../env";

type ExtendedSignedURLOptions = SignedURLOptions & {
  command?: "get" | "put" | "delete";
};

const client = new S3Client({
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
  endpoint: env.R2_ENDPOINT,
  region: "auto",
});
class ExtendedS3Driver extends S3Driver {
  /**
   * Returns the signed/temporary URL of the file. By default, the signed URLs
   * expire in 30mins, but a custom expiry can be defined using
   * "options.expiresIn" property.
   */
  async getSignedUrl(key: string, options?: ExtendedSignedURLOptions): Promise<string> {
    const { command = "get", contentDisposition, contentType, expiresIn, ...rest } = { ...options };

    /**
     * Options passed to GCS when generating the signed URL.
     */
    const expires = string.seconds.parse(expiresIn || "30mins");

    /**
     * Options given to the GetObjectCommand when create a signed
     * URL
     */
    const signedURLOptions: GetObjectCommandInput | PutObjectCommandInput = {
      Key: key,
      Bucket: this.options.bucket,
      ResponseContentType: contentType,
      ResponseContentDisposition: contentDisposition,
      ...rest,
    };

    /**
     * Use custom implementation when exists.
     */
    const generateSignedURL = this.options.urlBuilder?.generateSignedURL;
    if (generateSignedURL) {
      console.debug(
        "using custom implementation for generating signed URL %s:%s",
        this.options.bucket,
        key
      );
      return generateSignedURL(key, signedURLOptions, client);
    }

    console.debug("generating signed URL %s:%s", this.options.bucket, key);

    const commandObject =
      command === "put"
        ? this.createPutObjectCommand(client, signedURLOptions)
        : this.createGetObjectCommand(client, signedURLOptions);

    return getSignedUrl(client, commandObject, {
      expiresIn: expires,
    });
  }
}

// eslint-disable-next-line import/no-unused-modules
export const drive = new DriveManager({
  default: "r2",
  services: {
    r2: () =>
      new ExtendedS3Driver({
        client,
        credentials: {
          accessKeyId: env.R2_ACCESS_KEY_ID,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY,
        },
        endpoint: env.R2_ENDPOINT,
        region: "auto",
        supportsACL: false,
        bucket: env.R2_BUCKET,
        visibility: "private",
        cdnUrl: env.R2_CDN_URL,
      }),
  },
});
