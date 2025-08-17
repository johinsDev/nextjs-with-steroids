"use client";

import { useMemo, useState } from "react";

import { redirect } from "next/navigation";

import { Loader2, QrCode as QrCodeIcon, ShieldCheck, ShieldOff } from "lucide-react";
import QRCode from "react-qr-code";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

import { authClient } from "@/lib/auth-client";

export function HomeView() {
  const { data: session } = authClient.useSession();
  const [twoFactorVerifyURI, setTwoFactorVerifyURI] = useState<string>("");
  const [twoFaPassword, setTwoFaPassword] = useState<string>("");
  const [isPendingTwoFa, setIsPendingTwoFa] = useState<boolean>(false);
  const [twoFactorDialog, setTwoFactorDialog] = useState<boolean>(false);

  const buttonText = useMemo(() => {
    if (isPendingTwoFa) return null;
    return session?.user.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA";
  }, [isPendingTwoFa, session?.user.twoFactorEnabled]);

  return (
    <div className="max-w-screen-md mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle>User</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-8 grid-cols-1">
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="hidden h-9 w-9 sm:flex ">
                  <AvatarImage
                    src={session?.user.image || undefined}
                    alt="Avatar"
                    className="object-cover"
                  />
                  <AvatarFallback>{session?.user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="grid">
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-medium leading-none">{session?.user.name}</p>
                  </div>
                  <p className="text-sm">{session?.user.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-y py-4 flex items-center flex-wrap justify-between gap-2">
            <div className="flex flex-col gap-2">
              <p className="text-sm">Two Factor</p>
              <div className="flex gap-2">
                {!!session?.user.twoFactorEnabled && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <QrCodeIcon size={16} />
                        <span className="md:text-sm text-xs">Scan QR Code</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] w-11/12">
                      <DialogHeader>
                        <DialogTitle>Scan QR Code</DialogTitle>
                        <DialogDescription>Scan the QR code with your TOTP app</DialogDescription>
                      </DialogHeader>

                      {twoFactorVerifyURI ? (
                        <>
                          <div className="flex items-center justify-center">
                            <QRCode value={twoFactorVerifyURI} />
                          </div>
                          <div className="flex gap-2 items-center justify-center">
                            <p className="text-sm text-muted-foreground">Copy URI to clipboard</p>
                            <CopyButton textToCopy={twoFactorVerifyURI} />
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <PasswordInput
                            value={twoFaPassword}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setTwoFaPassword(e.target.value)
                            }
                            placeholder="Enter Password"
                          />
                          <Button
                            onClick={async () => {
                              if (twoFaPassword.length < 8) {
                                toast.error("Password must be at least 8 characters");
                                return;
                              }
                              await authClient.twoFactor.getTotpUri(
                                {
                                  password: twoFaPassword,
                                },
                                {
                                  onSuccess(context) {
                                    setTwoFactorVerifyURI(context.data.totpURI);
                                  },
                                }
                              );
                              setTwoFaPassword("");
                            }}
                          >
                            Show QR Code
                          </Button>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                )}

                <Dialog open={twoFactorDialog} onOpenChange={setTwoFactorDialog}>
                  <DialogTrigger asChild>
                    <Button
                      variant={session?.user.twoFactorEnabled ? "destructive" : "outline"}
                      className="gap-2"
                    >
                      {session?.user.twoFactorEnabled ? (
                        <ShieldOff size={16} />
                      ) : (
                        <ShieldCheck size={16} />
                      )}
                      <span className="md:text-sm text-xs">
                        {session?.user.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
                      </span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] w-11/12">
                    <DialogHeader>
                      <DialogTitle>
                        {session?.user.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
                      </DialogTitle>
                      <DialogDescription>
                        {session?.user.twoFactorEnabled
                          ? "Disable the second factor authentication from your account"
                          : "Enable 2FA to secure your account"}
                      </DialogDescription>
                    </DialogHeader>

                    {twoFactorVerifyURI ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-center">
                          <QRCode value={twoFactorVerifyURI} />
                        </div>
                        <Label htmlFor="password">Scan the QR code with your TOTP app</Label>
                        <Input
                          value={twoFaPassword}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setTwoFaPassword(e.target.value)
                          }
                          placeholder="Enter OTP"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <Label htmlFor="password">Password</Label>
                        <PasswordInput
                          id="password"
                          placeholder="Password"
                          value={twoFaPassword}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setTwoFaPassword(e.target.value)
                          }
                        />
                      </div>
                    )}
                    <DialogFooter>
                      <Button
                        disabled={isPendingTwoFa}
                        onClick={async () => {
                          if (twoFaPassword.length < 8 && !twoFactorVerifyURI) {
                            toast.error("Password must be at least 8 characters");
                            return;
                          }
                          setIsPendingTwoFa(true);
                          if (session?.user.twoFactorEnabled) {
                            await authClient.twoFactor.disable({
                              password: twoFaPassword,
                              fetchOptions: {
                                onError(context) {
                                  toast.error(context.error.message);
                                },
                                onSuccess() {
                                  toast("2FA disabled successfully");
                                  setTwoFactorDialog(false);
                                },
                              },
                            });
                          } else {
                            if (twoFactorVerifyURI) {
                              await authClient.twoFactor.verifyTotp({
                                code: twoFaPassword,
                                fetchOptions: {
                                  onError(context) {
                                    setIsPendingTwoFa(false);
                                    setTwoFaPassword("");
                                    toast.error(context.error.message);
                                  },
                                  onSuccess() {
                                    toast("2FA enabled successfully");
                                    setTwoFactorVerifyURI("");
                                    setIsPendingTwoFa(false);
                                    setTwoFaPassword("");
                                    setTwoFactorDialog(false);
                                  },
                                },
                              });
                              return;
                            }
                            await authClient.twoFactor.enable({
                              password: twoFaPassword,
                              fetchOptions: {
                                onError(context) {
                                  toast.error(context.error.message);
                                },
                                onSuccess(ctx) {
                                  setTwoFactorVerifyURI(ctx.data.totpURI);
                                  toast.success("2FA enabled successfully");
                                  setTwoFactorDialog(false);
                                },
                              },
                            });
                          }
                          setIsPendingTwoFa(false);
                          setTwoFaPassword("");
                        }}
                      >
                        {isPendingTwoFa ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          buttonText
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="gap-2 justify-between items-center">
          <Button
            onClick={() =>
              authClient.signOut({
                fetchOptions: {
                  onSuccess: () => {
                    redirect("/sign-in");
                  },
                },
              })
            }
          >
            Sign out
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
