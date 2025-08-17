"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { DesktopIcon, MobileIcon } from "@radix-ui/react-icons";
import { toast } from "sonner";
import { UAParser } from "ua-parser-js";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { authClient } from "@/lib/auth-client";
import type { Session } from "@/lib/auth-types";
import { formatSessionDate } from "@/lib/date";
import { SessionLocation } from "@/lib/ip";

function formatIP(ip: string | null | undefined) {
  if (!ip) return "";

  const localhostPatterns = ["127.0.0.1", "::1", "localhost", "0.0.0.0", "::ffff:127.0.0.1"];

  if (localhostPatterns.includes(ip)) return "localhost";

  return ip;
}

function browserName(userAgent: string | null | undefined) {
  if (!userAgent) return "";

  return new UAParser(userAgent).getBrowser().name;
}

function isMobile(userAgent: string | null | undefined) {
  if (!userAgent) return false;

  return new UAParser(userAgent).getDevice().type === "mobile";
}

function osName(userAgent: string | null | undefined) {
  if (!userAgent) return "";

  return new UAParser(userAgent).getOS().name;
}

function formatLocation(location: string | null | undefined) {
  if (!location) return "";

  const locationObject = JSON.parse(location) as SessionLocation;

  return `(${locationObject?.city}, ${locationObject?.country})`;
}

type ActiveSessionCardProps = {
  session: Session["session"];
  currentSession?: Session["session"];
};

export default function ActiveSessionCard({ session, currentSession }: ActiveSessionCardProps) {
  const router = useRouter();

  const [isTerminating, setIsTerminating] = useState<string | undefined>();

  const onTerminate = async () => {
    setIsTerminating(session.id);

    const res = await authClient.revokeSession({
      token: session.token,
    });

    if (res.error) {
      toast.error(res.error.message);
    } else {
      toast.success("Session terminated successfully");
    }

    router.refresh();

    setIsTerminating(undefined);
  };

  return (
    <div className="flex gap-4">
      {isMobile(session.userAgent) ? (
        <MobileIcon className="h-10 w-10" />
      ) : (
        <DesktopIcon className="h-10 w-10" />
      )}
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">
                {osName(session.userAgent)}, {browserName(session.userAgent)}
              </span>
              {session.id === currentSession?.id && <Badge variant="secondary">This device</Badge>}
            </div>
            <div className="text-sm text-muted-foreground">
              {browserName(session.userAgent)} {formatIP(session.ipAddress)}
            </div>
            <div className="text-sm text-muted-foreground">
              {formatIP(session.ipAddress)} {formatLocation(session.location)}
            </div>
            <div className="text-sm text-muted-foreground">
              {formatSessionDate(session.createdAt)}
            </div>
          </div>
          {session.id !== currentSession?.id && (
            <Button
              size="sm"
              variant={session.id === currentSession?.id ? "outline" : "default"}
              onClick={onTerminate}
              loading={isTerminating === session.id}
            >
              Terminate
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
