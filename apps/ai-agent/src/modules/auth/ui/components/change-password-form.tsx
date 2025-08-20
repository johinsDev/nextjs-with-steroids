import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { SaveIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";

import { authClient } from "@/lib/auth-client";

import { passwordSchema } from "@/modules/auth/schemas/password-schema";
import { trpc } from "@/trpc/client";

import { setPasswordSchema } from "../../schemas/set-password-schema";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: "Current password is required" }),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, { message: "Please confirm your new password" }),
    revokeOtherSessions: z.boolean(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ChangePasswordSchemaType = z.infer<typeof changePasswordSchema>;
type SetPasswordSchemaType = z.infer<typeof setPasswordSchema>;

export function ChangePasswordForm() {
  const { data: userHasPassword } = trpc.account.userHasPassword.useQuery();

  const form = useForm<ChangePasswordSchemaType>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      revokeOtherSessions: false,
    },
  });

  const setPasswordForm = useForm<SetPasswordSchemaType>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const utils = trpc.useUtils();

  const qc = useQueryClient();

  const { mutate: setPassword, isPending: isSetPasswordPending } =
    trpc.account.setPassword.useMutation({
      onSuccess: () => {
        toast.success("Password set successfully");
        utils.account.userHasPassword.invalidate();
        qc.invalidateQueries({ queryKey: ["activeSessions"] });
      },
      onError: (error) => {
        toast.error(error.message);
        setPasswordForm.reset();
      },
    });

  const onSetPasswordSubmit = async (data: SetPasswordSchemaType) => {
    setPassword({
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
      revokeOtherSessions: data.revokeOtherSessions,
    });
  };

  const onSubmit = async (data: ChangePasswordSchemaType) => {
    try {
      const response = await authClient.changePassword({
        newPassword: data.newPassword,
        currentPassword: data.currentPassword,
        revokeOtherSessions: data.revokeOtherSessions,
      });

      if (response.error) {
        toast.error(response.error.message);
        return;
      }

      toast.success("Password changed successfully");

      // Reset form
      form.reset();
    } catch (error) {
      const e = error as Error;
      toast.error(e?.message || "Failed to change password");
    }
  };

  return (
    <div>
      <h3 className="text-base font-medium">
        {userHasPassword ? "Change Password" : "Set Password"}
      </h3>

      <p className="text-sm text-muted-foreground mb-6">
        {userHasPassword
          ? "Enter your current password and new password to change your password"
          : "Enter a new password to set your password"}
      </p>

      {!userHasPassword && (
        <Form {...setPasswordForm}>
          <form onSubmit={setPasswordForm.handleSubmit(onSetPasswordSubmit)} className="space-y-4">
            <FormField
              control={setPasswordForm.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <PasswordInput {...field} placeholder="Enter your new password" />
                  </FormControl>
                  <FormDescription>
                    Password must be at least 8 characters with uppercase, lowercase, number, and
                    special character
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={setPasswordForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <PasswordInput {...field} placeholder="Confirm your new password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={setPasswordForm.control}
              name="revokeOtherSessions"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal">Revoke other sessions</FormLabel>
                    <FormDescription className="text-sm">
                      Sign out from all other devices when changing password
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              loading={isSetPasswordPending}
              icon={SaveIcon}
              className="mt-4"
              iconPlacement="left"
            >
              Change Password
            </Button>
          </form>
        </Form>
      )}

      {userHasPassword && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <PasswordInput {...field} placeholder="Enter your current password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <PasswordInput {...field} placeholder="Enter your new password" />
                  </FormControl>
                  <FormDescription>
                    Password must be at least 8 characters with uppercase, lowercase, number, and
                    special character
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <PasswordInput {...field} placeholder="Confirm your new password" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="revokeOtherSessions"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal">Revoke other sessions</FormLabel>
                    <FormDescription className="text-sm">
                      Sign out from all other devices when changing password
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <Button
              type="submit"
              loading={form.formState.isSubmitting}
              icon={SaveIcon}
              className="mt-4"
              iconPlacement="left"
            >
              Update Password
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
}
