"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircleIcon } from "lucide-react";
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

import { trpc } from "@/trpc/client";

const forgotPasswordSchema = z.object({
  email: z.email(),
});

export const ForgotPasswordView = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const { mutateAsync: checkEmail } = trpc.account.checkEmail.useMutation();

  const loading = form.formState.isSubmitting;

  const onSubmit = async (data: z.infer<typeof forgotPasswordSchema>) => {
    try {
      // check if email exists

      await checkEmail(data);

      // Trigger password reset using the auth client
      await authClient.forgetPassword({
        email: data.email,
        redirectTo: "/reset-password",
      });

      setIsSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to send reset password email. Please try again."
      );
    }
  };

  if (isSubmitted) {
    return (
      <div className="flex flex-col gap-6">
        <Card className="overflow-hidden p-0">
          <CardContent className="grid p-0 md:grid-cols-2">
            <div className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <CheckCircleIcon className="size-16 text-green-600 mb-4" />
                  <h1 className="text-2xl font-semibold">Check your email</h1>
                  <p className="text-muted-foreground text-balance">
                    We&apos;ve sent you a password reset link. Please check your email and click the
                    link to reset your password.
                  </p>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    Didn&apos;t receive the email? Check your spam folder or try again.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsSubmitted(false);
                      form.reset();
                    }}
                  >
                    Try again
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

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center">
                  <h1 className="text-2xl font-semibold mb-4">Forgot your password?</h1>
                  <p className="text-muted-foreground text-balance">
                    Enter your email address and we&apos;ll send you a link to reset your password.
                  </p>
                </div>

                <div className="grid gap-3">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your email"
                            type="email"
                            autoComplete="email"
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
                  Send reset link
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
