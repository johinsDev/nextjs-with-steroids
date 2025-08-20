import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { TabsContent } from "@/components/ui/tabs";

import { ChangePasswordForm } from "@/modules/auth/ui/components/change-password-form";
import { DeleteAccount } from "@/modules/auth/ui/components/delete-account";

import { ActiveSessions } from "./active-sessions";

export function SecurityTab() {
  return (
    <TabsContent
      value="security"
      className="mt-0 overflow-hidden h-full flex flex-col px-4 md:px-8"
    >
      <div className="text-xl font-semibold">Security</div>

      <Separator className="my-8" />

      <div className="flex-1 pb-8 overflow-hidden">
        <ScrollArea className="h-full w-full">
          <div className="px-2">
            {/* Active Devices */}
            <ActiveSessions />

            {/* Change Password */}
            <Separator className="my-8" />
            <ChangePasswordForm />

            {/* Account Termination */}
            <Separator className="my-8" />
            <DeleteAccount />
          </div>
        </ScrollArea>
      </div>
    </TabsContent>
  );
}
