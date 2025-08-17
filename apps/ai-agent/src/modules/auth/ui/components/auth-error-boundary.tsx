"use client";

import { PropsWithChildren } from "react";

import { ErrorBoundary } from "react-error-boundary";

import { Button } from "@/components/ui/button";

import { authClient } from "@/lib/auth-client";

function AuthErrorFallback() {
  return (
    <div>
      <p>There was an error</p>
      <Button
        onClick={async () => {
          authClient.signOut().then(() => {
            globalThis.location.reload();
          });
        }}
      >
        Reload
      </Button>
    </div>
  );
}

export function AuthErrorBoundary({ children }: PropsWithChildren<object>) {
  return <ErrorBoundary fallbackRender={() => <AuthErrorFallback />}>{children}</ErrorBoundary>;
}
