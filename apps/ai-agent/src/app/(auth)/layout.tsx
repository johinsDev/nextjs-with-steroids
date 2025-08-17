import { PropsWithChildren } from "react";

type AuthLayoutProps = PropsWithChildren;

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="bg-muted flex min-h-svh items-center flex-col justify-center p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-3xl">{children}</div>
    </div>
  );
}
