"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon, OctagonAlertIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { authClient } from "@/lib/auth-client";

import { passwordSchema } from "@/modules/auth/schemas/password-schema";

const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const ResetPasswordView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const loading = form.formState.isSubmitting;

  const isValidToken = searchParams.get("token") !== null;

  const isSubmitted = form.formState.isSubmitSuccessful;

  const onSubmit = async (data: z.infer<typeof resetPasswordSchema>) => {
    const token = searchParams.get("token");

    if (!token) {
      toast.error("Invalid or missing reset token. Please request a new password reset.");
      return;
    }

    try {
      // Reset password using the auth client
      await authClient.resetPassword({
        token,
        newPassword: data.password,
      });

      toast.success("Password reset successfully! Redirecting to sign in...");

      setTimeout(() => {
        router.push("/sign-in");
      }, 2000);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to reset password. Please try again.";

      toast.error(errorMessage);
    }
  };

  if (isValidToken === false) {
    return (
      <div className="flex flex-col gap-6">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">
            <div className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <OctagonAlertIcon className="size-16 text-destructive mb-4" />
                  <h1 className="text-2xl font-semibold">Invalid Reset Link</h1>
                  <p className="text-muted-foreground text-balance">
                    The password reset link is invalid or has expired. Please request a new password
                    reset.
                  </p>
                </div>

                <div className="text-center">
                  <Button onClick={() => router.push("/forgot-password")} className="w-full">
                    Request New Reset Link
                  </Button>
                </div>

                <div className="text-center text-sm">
                  Remember your password?{" "}
                  <Link href="/sign-in" className="underline underline-offset-4">
                    Sign in
                  </Link>
                </div>
              </div>
            </div>

            <div className="bg-radial from-green-700 to-green-900 relative hidden md:flex flex-col gap-y-4 items-center justify-center">
              <Image src="/logo.svg" alt="Meet.AI" className="size-24" width={96} height={96} />
              <p className="text-2xl font-semibold text-white">Meet.AI</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="flex flex-col gap-6">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">
            <div className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <CheckCircleIcon className="size-16 text-green-600 mb-4" />
                  <h1 className="text-2xl font-semibold">Password Reset Successfully!</h1>
                  <p className="text-muted-foreground text-balance">
                    Your password has been updated. You will be redirected to the sign-in page
                    shortly.
                  </p>
                </div>

                <div className="text-center">
                  <Button onClick={() => router.push("/sign-in")} className="w-full">
                    Go to Sign In
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-radial from-green-700 to-green-900 relative hidden md:flex flex-col gap-y-4 items-center justify-center">
              <Image src="/logo.svg" alt="Meet.AI" className="size-24" width={96} height={96} />
              <p className="text-2xl font-semibold text-white">Meet.AI</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isValidToken === null) {
    return (
      <div className="flex flex-col gap-6">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">
            <div className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <div className="size-16 bg-muted rounded-full animate-pulse mb-4" />
                  <h1 className="text-2xl font-semibold">Verifying Reset Link</h1>
                  <p className="text-muted-foreground text-balance">
                    Please wait while we verify your password reset link...
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-radial from-green-700 to-green-900 relative hidden md:flex flex-col gap-y-4 items-center justify-center">
              <Image src="/logo.svg" alt="Meet.AI" className="size-24" width={96} height={96} />
              <p className="text-2xl font-semibold text-white">Meet.AI</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <h1 className="text-2xl font-semibold mb-4">Reset Your Password</h1>
                  <p className="text-muted-foreground text-balance">
                    Enter your new password below to complete the reset process.
                  </p>
                </div>

                <div className="grid gap-3">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Password</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter new password"
                            type="password"
                            autoComplete="new-password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-3">
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm New Password</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Confirm new password"
                            type="password"
                            autoComplete="new-password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loading}
                  loading={loading}
                  hideTheChildrenOnLoading
                >
                  Reset Password
                </Button>

                <div className="text-center text-sm">
                  Remember your password?{" "}
                  <Link href="/sign-in" className="underline underline-offset-4">
                    Sign in
                  </Link>
                </div>
              </div>
            </form>
          </Form>

          <div className="bg-radial from-green-700 to-green-900 relative hidden md:flex flex-col gap-y-4 items-center justify-center">
            <Image src="/logo.svg" alt="Meet.AI" className="size-24" width={96} height={96} />
            <p className="text-2xl font-semibold text-white">Meet.AI</p>
          </div>
        </CardContent>
      </Card>

      <div className="text-muted-foreground text-center text-xs text-balance">
        By clicking continue, you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4 hover:text-primary">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">
          Privacy Policy
        </Link>
      </div>
    </div>
  );
};
