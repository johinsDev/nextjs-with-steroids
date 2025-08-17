"use client";

import { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { User } from "better-auth";
import { Loader2Icon, LogOut, UserCircle } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { authClient } from "@/lib/auth-client";

type AuthMenuProps = {
  user: User | null;
};

export function AuthMenu({ user }: AuthMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const router = useRouter();

  const [isSignOut, setIsSignOut] = useState<boolean>(false);

  const onLogout = async (e: React.MouseEvent) => {
    setIsSignOut(true);

    e.preventDefault();

    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");

          router.refresh();

          setIsSignOut(false);
        },
      },
    });
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            {!!user?.image && <AvatarImage src={user?.image} alt={user.name} />}
            <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuItem className="flex items-center">
          <Avatar className="h-8 w-8">
            {!!user?.image && <AvatarImage src={user?.image} alt={user.name} />}
            <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
          </Avatar>

          <div>
            <div className="font-medium">{user?.name}</div>
            <div className="text-xs text-muted-foreground">{user?.email}</div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/?profile=profile">
            <UserCircle className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onLogout} disabled={isSignOut}>
          {isSignOut ? (
            <Loader2Icon size={15} className="animate-spin" />
          ) : (
            <>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </>
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
