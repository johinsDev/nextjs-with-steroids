import { useQuery } from "@tanstack/react-query";

import { ScrollArea } from "@/components/ui/scroll-area";
import { TabsContent } from "@/components/ui/tabs";

import { authClient } from "@/lib/auth-client";
import { Session } from "@/lib/auth-types";

import ActiveSessionCard from "@/modules/auth/ui/components/active-session-card";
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
    <TabsContent value="security" className="mt-0">
      <div className="text-xl font-semibold mb-8 border-b pb-4">Security</div>

      {/* Active Devices */}
      <div className="mb-8">
        <h3 className="text-base font-medium mb-4">Active devices</h3>
        <ScrollArea className="w-full pr-4 max-h-96">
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
        </ScrollArea>
      </div>

      {/* Account Termination */}
      <DeleteAccount />
    </TabsContent>
  );
}
