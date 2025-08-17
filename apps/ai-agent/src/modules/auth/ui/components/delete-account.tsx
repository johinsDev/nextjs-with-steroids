"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { authClient } from "@/lib/auth-client";

import { passwordSchema } from "@/modules/auth/schemas/password-schema";

const formSchema = z.object({
  password: passwordSchema,
});

export function DeleteAccount() {
  const router = useRouter();

  const form = useForm<{ password: string }>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
    },
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleDeleteAccount = (data: z.infer<typeof formSchema>) => {
    setIsPending(true);
    authClient.deleteUser({
      password: data.password,
      fetchOptions: {
        onSuccess() {
          toast.success("Account deleted");
          setIsDeleteDialogOpen(false);
          router.refresh();
          setIsPending(false);
        },
        onError(error) {
          toast.error(error.error.message || "Failed to delete account");
          setIsPending(false);
        },
      },
    });
  };

  return (
    <div className="border-t border-border pt-6">
      <div className="flex md:items-center justify-between flex-col md:flex-row gap-4">
        <h3 className="text-base font-medium">Account termination</h3>
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Delete account</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleDeleteAccount)}>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete account</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your account and
                    remove your data from our servers.
                  </AlertDialogDescription>

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem className="mt-4">
                        <FormLabel>Password *</FormLabel>
                        <FormDescription>
                          Please enter your password to delete your account.
                        </FormDescription>
                        <FormControl>
                          <Input type="password" placeholder="Password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-8">
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive hover:bg-destructive/90"
                    disabled={isPending}
                    type="submit"
                  >
                    {isPending && (
                      <span className="pointer-events-none me-2 flex-1">
                        <Loader2Icon className="mr-2 h-5 w-5 animate-spin" />
                      </span>
                    )}
                    Yes, delete my account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </form>
            </Form>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
