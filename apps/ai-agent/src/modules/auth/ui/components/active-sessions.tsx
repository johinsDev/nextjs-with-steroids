import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { Session } from "@/lib/auth-types";

import ActiveSessionCard from "@/modules/auth/ui/components/active-session-card";

export function ActiveSessions() {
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
  );
}
