import { accountProcedure } from "@/modules/auth/procedures/account-procedure";
import { createTRPCRouter } from "@/trpc/init";

export const appRouter = createTRPCRouter({
  //   getUrl: protectedProcedure
  //     .input(
  //       z.object({
  //         key: z.string(),
  //       })
  //     )
  //     .mutation(async ({ input: { key } }) => {
  //       return drive.use("r2").getUrl(key);
  //     }),
  //   generateUrl: protectedProcedure
  //     .input(
  //       z.object({
  //         name: z.string(),
  //         type: z
  //           .string()
  //           .refine((type) => IMAGE_MIME_TYPE.includes(type as ImageMimeType), {
  //             message: "Invalid image type",
  //           })
  //           .optional(),
  //       })
  //     )
  //     .mutation(async ({ input: { name, type } }) => {
  //       return drive.use("r2").getSignedUrl(name, {
  //         expiresIn: 60 * 5,
  //         contentType: type,
  //         command: "put",
  //       });
  //     }),
  account: accountProcedure,
});

// export type definition of API
export type AppRouter = typeof appRouter;
