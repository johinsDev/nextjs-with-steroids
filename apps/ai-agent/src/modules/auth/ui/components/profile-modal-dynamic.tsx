"use client";

import dynamic from "next/dynamic";

export const ProfileModalDynamic = dynamic(
  () => import("@/modules/auth/ui/components/profile-modal").then((mod) => mod.ProfileModal),
  {
    ssr: false,
  }
);
