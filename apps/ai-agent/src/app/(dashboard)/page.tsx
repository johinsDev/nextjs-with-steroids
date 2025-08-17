import { Suspense } from "react";

import { AuthButton } from "@/modules/auth/ui/components/auth-button";
import { AuthButtonFallback } from "@/modules/auth/ui/components/auth-button-fallback";
import { AuthErrorBoundary } from "@/modules/auth/ui/components/auth-error-boundary";
import { HomeView } from "@/modules/home/ui/views/home-view";

export default async function Home() {
  return (
    <div>
      <AuthErrorBoundary>
        <Suspense fallback={<AuthButtonFallback />}>
          <AuthButton />
        </Suspense>
      </AuthErrorBoundary>
      <HomeView />
    </div>
  );
}
