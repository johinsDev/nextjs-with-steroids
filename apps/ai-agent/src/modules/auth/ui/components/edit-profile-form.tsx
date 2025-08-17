import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { SaveIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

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

// import { AvatarInput } from "./profile/avatar-input";

const ProfileSchema = z.object({
  name: z.string().nonempty({
    message: "Name is required",
  }),
  image: z.string().url({
    message: "Imaage is required",
  }),
});

type ProfileSchemaType = z.infer<typeof ProfileSchema>;

export function EditProfileForm() {
  const { data } = authClient.useSession();

  const router = useRouter();

  const form = useForm<ProfileSchemaType>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      name: data?.user.name ?? "",
      image: data?.user.image ?? "",
    },
  });

  const onSubmit = async (data: ProfileSchemaType) => {
    try {
      await authClient.updateUser({
        image: data.image,
        name: data.name,
      });

      toast.success("Profile updated");

      router.refresh();
    } catch (error) {
      const e = error as Error;

      toast.error(e?.message || "Failed to update profile");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="relative w-full grid gap-2">
        <FormField
          control={form.control}
          name="image"
          render={() => (
            <FormItem className="p-0 w-full overflow-hidden">
              <FormLabel>Profile Picture</FormLabel>
              <FormControl>{/* <AvatarInput {...field} /> */}</FormControl>
              <FormDescription>Upload a profile picture</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="p-0 w-full">
              <FormLabel htmlFor="name">Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Name" />
              </FormControl>
              <FormDescription>Enter your name</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="ml-auto h-8 w-28 gap-0"
          loading={form.formState.isSubmitting}
          icon={SaveIcon}
          iconPlacement="left"
          iconProps={{
            className: "flex-0",
          }}
        >
          <span>Save</span>
        </Button>
      </form>
    </Form>
  );
}
