import { useQuery } from "@tanstack/react-query";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { TabsContent } from "@/components/ui/tabs";

import { authClient } from "@/lib/auth-client";
import { Session } from "@/lib/auth-types";

import ActiveSessionCard from "@/modules/auth/ui/components/active-session-card";
import { ChangePasswordForm } from "@/modules/auth/ui/components/change-password-form";
import { DeleteAccount } from "@/modules/auth/ui/components/delete-account";

export function SecurityTab() {
  const { data: currentSession } = authClient.useSession();

  const { data: activeSessions } = useQuery({
    queryKey: ["activeSessions"],
    queryFn: () => {
      return authClient.listSessions().then((sessions) => {
        return sessions.data;
      });
    },
  });

  return (
    <TabsContent
      value="security"
      className="mt-0 overflow-hidden h-full flex flex-col px-4 md:px-8"
    >
      <div className="text-xl font-semibold">Security</div>

      <Separator className="my-8" />

      <div className="flex-1 pb-8 overflow-hidden">
        <ScrollArea className="h-full w-full">
          {/* Active Devices */}
          <div>
            <h3 className="text-base font-medium mb-4">Active devices</h3>

            <div className="space-y-6">
              {activeSessions
                ?.filter((session) => session.userAgent)
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                .sort((a) => (a.id === currentSession?.session.id ? -1 : 1))
                .map((session) => {
                  return (
                    <ActiveSessionCard
                      key={session.id}
                      session={session as Session["session"]}
                      currentSession={currentSession?.session as Session["session"]}
                    />
                  );
                })}
            </div>
          </div>

          <Separator className="my-8" />

          {/* Change Password */}
          <div>
            <h3 className="text-base font-medium mb-6">Change Password</h3>
            <ChangePasswordForm />
          </div>

          <Separator className="my-8" />

          {/* Account Termination */}
          <DeleteAccount />
        </ScrollArea>
      </div>
    </TabsContent>
  );
}
