"use client";

import { AvatarIcon } from "@radix-ui/react-icons";
import { LockIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { authClient } from "@/lib/auth-client";

import { useProfileModal } from "@/modules/auth/hooks/use-profile-modal";
import { ProfileTab } from "@/modules/auth/ui/components/profile-tab";
import { SecurityTab } from "@/modules/auth/ui/components/security-tab";

export function ProfileModal() {
  const { isOpen, setIsOpen, tab, setTab } = useProfileModal();

  const { data } = authClient.useSession();

  if (!data?.session) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="md:max-w-4xl p-0 border-none bg-gray-50 h-full md:max-h-[calc(55vh)] max-w-full top-0 left-0 translate-x-0 translate-y-0 rounded-none md:rounded-lg md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 overflow-hidden">
        <Tabs
          defaultValue="profile"
          value={tab ?? "profile"}
          orientation="vertical"
          className="flex w-full h-full min-h-96 gap-0"
          onValueChange={(value) => setTab(value as "profile" | "security")}
        >
          <TabsList className="flex-col gap-1 rounded-none justify-start p-2 text-foreground w-16 md:w-64 bg-transparent md:px-6">
            <DialogHeader className="my-8 w-full hidden md:block">
              <DialogTitle>Account</DialogTitle>
              <DialogDescription>Manage your account info.</DialogDescription>
            </DialogHeader>

            <TabsTrigger
              value="profile"
              className="relative w-full justify-center md:justify-start text-gray-500 hover:bg-accent hover:text-foreground data-[state=active]:shadow-none text-sm data-[state=active]:hover:bg-gray-200 data-[state=active]:bg-gray-200 py-2"
            >
              <AvatarIcon className="md:-ms-0.5 md:me-1.5 size-5" />
              <span className="hidden md:block">Profile</span>
            </TabsTrigger>

            <TabsTrigger
              value="security"
              className="relative w-full justify-center md:justify-start text-gray-500 hover:bg-accent hover:text-foreground data-[state=active]:shadow-none text-sm data-[state=active]:hover:bg-gray-200 data-[state=active]:bg-gray-200 py-2"
            >
              <LockIcon className="md:-ms-0.5 md:me-1.5 size-5" />
              <span className="hidden md:block">Security</span>
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="grow rounded-lg text-start border bg-white">
            <div className="px-2 md:px-8 py-10 w-full">
              <SecurityTab />

              <ProfileTab />
            </div>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
