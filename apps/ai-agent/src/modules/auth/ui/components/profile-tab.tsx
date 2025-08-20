/* eslint-disable @typescript-eslint/no-explicit-any */
import { JSX, useMemo, useState } from "react";

import { RiGithubFill, RiGoogleFill } from "@remixicon/react";
import { useMutation } from "@tanstack/react-query";
import { SocialProviderList } from "better-auth/social-providers";
import { Loader2Icon, PlusIcon } from "lucide-react";
import { toast } from "sonner";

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { TabsContent } from "@/components/ui/tabs";

import { authClient } from "@/lib/auth-client";

import { trpc } from "@/trpc/client";

import { EditProfileForm } from "./edit-profile-form";

const PROVIDERS: Partial<Record<SocialProviderList[number], { name: string; icon: JSX.Element }>> =
  {
    google: {
      name: "Google",
      icon: <RiGoogleFill className="h-6 w-6 text-google" />,
    },
    github: {
      name: "GitHub",
      icon: <RiGithubFill className="h-6 w-6 text-github" />,
    },
  };

type AccountLinkedProps = {
  account: {
    id: string;
    email: string | null;
    provider: SocialProviderList[number];
  };
  total: number;
};

function AccountLinked({ account, total }: AccountLinkedProps) {
  const [alertOpen, setAlertOpen] = useState(false);

  const utils = trpc.useUtils();

  const { mutate, isPending } = useMutation({
    mutationFn: (providerId: string) => {
      return new Promise((resolve, reject) => {
        authClient.unlinkAccount(
          {
            providerId,
          },
          {
            onSuccess(context) {
              utils.account.list.invalidate().then(() => {
                resolve(context.data);
              });
            },
            onError(context) {
              reject(context.error);
            },
          }
        );
      });
    },
    onError: (error) => {
      toast.error(error.message);
    },
    onSuccess() {
      toast.success("Account unlinked");
      setAlertOpen(false);
    },
  });

  const provider = PROVIDERS[account.provider];

  if (!provider) {
    return null;
  }

  const icon = provider?.icon;
  const name = provider?.name;

  return (
    <div key={account.id} className="flex items-center justify-between gap-2 w-full">
      <div className="flex items-start gap-2 flex-col md:flex-row md:items-center">
        <div className="flex items-center gap-2">
          {icon}
          <span>{name}</span>
        </div>
        <span className="text-muted-foreground hidden md:block">•</span>
        <span className="text-muted-foreground">{account?.email ?? "No email"}</span>
      </div>
      {total > 1 && (
        <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
              Unlink
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Unlink {name} Account</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to unlink your {name} account? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={(e) => {
                  e.preventDefault();
                  mutate(account.provider);
                }}
                disabled={isPending}
              >
                {isPending && (
                  <span className="pointer-events-none me-2 flex-1">
                    <Loader2Icon className="mr-2 h-5 w-5 animate-spin" />
                  </span>
                )}
                Unlink Account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="flex gap-4 flex-col mb-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          {/* GitHub Icon Skeleton */}
          <Skeleton className="w-6 h-6 rounded-full" />

          {/* GitHub text and email skeleton */}
          <div className="flex items-center gap-1">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="w-1 h-1 rounded-full" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>

        {/* Unlink button skeleton */}
        <Skeleton className="h-4 w-12" />
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          {/* GitHub Icon Skeleton */}
          <Skeleton className="w-6 h-6 rounded-full" />

          {/* GitHub text and email skeleton */}
          <div className="flex items-center gap-1">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="w-1 h-1 rounded-full" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>

        {/* Unlink button skeleton */}
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}

export function ProfileTab() {
  const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);

  const { data: accounts, isLoading } = trpc.account.list.useQuery();

  const utils = trpc.useUtils();

  const { mutate, isPending } = useMutation({
    mutationFn: (provider: SocialProviderList[number]) => {
      return new Promise((resolve, reject) => {
        authClient.linkSocial(
          {
            provider,
            callbackURL: "/?profile=profile",
          },
          {
            onSuccess(context) {
              resolve(context.data);
            },
            onError(context) {
              reject(context.error);
            },
          }
        );
      });
    },
    onSuccess() {
      toast.success("Account linked");
    },
    onError(error) {
      toast.error(error.message);
    },
    onSettled() {
      return utils.account.list.invalidate();
    },
  });

  const hasMoreAccountsToLink = useMemo(() => {
    return Object.keys(PROVIDERS).some((provider) => {
      return !accounts?.some((account) => account.providerId === provider);
    });
  }, [accounts]);

  return (
    <TabsContent value="profile" className="mt-0 px-4 md:px-8">
      <div className="text-xl font-semibold">Profile Details</div>

      {/* Profile */}

      <Separator className="my-4" />

      <section>
        <h3 className="text-base font-medium mb-4">Profile</h3>

        <EditProfileForm />
      </section>

      <Separator className="my-4" />

      {/* Accounts */}
      <div className="mb-8">
        <h3 className="text-base font-medium mb-4">Connected accounts</h3>
        <div className="w-full md:pr-4 max-h-96">
          {isLoading && <AccountSkeleton />}

          <div className="space-y-3 text-sm">
            {accounts
              ?.filter(
                (account: any) => PROVIDERS[account.providerId as SocialProviderList[number]]
              )
              ?.map((account: any) => {
                return (
                  <AccountLinked
                    key={account.id}
                    account={{
                      id: account.id,
                      email: account.email,
                      provider: account.providerId as SocialProviderList[number],
                    }}
                    total={accounts.length}
                  />
                );
              })}

            <Dialog open={isConnectDialogOpen} onOpenChange={setIsConnectDialogOpen}>
              {hasMoreAccountsToLink && (
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    icon={PlusIcon}
                    loading={isPending}
                    disabled={isLoading}
                  >
                    Connect account
                  </Button>
                </DialogTrigger>
              )}
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Connect account</DialogTitle>
                  <DialogDescription>Choose a provider to connect your account</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  {Object.entries(PROVIDERS)
                    .filter(
                      ([providerId]) =>
                        !accounts?.some((account: any) => account.providerId === providerId)
                    )
                    .map(([providerId, provider]) => (
                      <Button
                        key={provider.name}
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                        onClick={() => {
                          mutate(providerId as SocialProviderList[number]);
                          setIsConnectDialogOpen(false);
                        }}
                      >
                        {provider.icon}
                        {provider.name}
                      </Button>
                    ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </TabsContent>
  );
}
