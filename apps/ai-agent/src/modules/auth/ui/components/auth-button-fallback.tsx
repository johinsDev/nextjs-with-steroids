import { headers } from "next/headers";
import Link from "next/link";

import { UserCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { AuthMenu } from "@/modules/auth/ui/components/auth-menu";

function checkOptimisticSession(headers: Headers) {
  const guessIsSignIn =
    headers.get("cookie")?.includes("better-auth.session") ||
    headers.get("cookie")?.includes("__Secure-better-auth.session-token");
  return !!guessIsSignIn;
}

export async function AuthButtonFallback() {
  const guessIsSignIn = checkOptimisticSession(await headers());

  if (guessIsSignIn) {
    return <AuthMenu user={null} />;
  }

  return (
    <Button
      variant="outline"
      className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-500 border-blue-500/20 rounded-full shadow-none"
      asChild
    >
      <Link href="/sign-in">
        <UserCircleIcon />
        Sign in
      </Link>
    </Button>
  );
}
