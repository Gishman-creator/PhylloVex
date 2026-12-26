"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LogOut } from "lucide-react";
import { PasswordInput } from "@/components/site/password-input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, ApiError, messageOf } from "@/lib/api";
import { signOut } from "@/lib/company";

type Me = { name: string; role: string } | null;
/** A wrong password and an unanswered request (status 0) read the same. Someone whose own internet is off is still told so. */
const signInError = (e: unknown) => (e instanceof ApiError && !e.status && navigator.onLine ? "That email and password don’t match." : messageOf(e));
const home = (role: string) => (role === "Administrator" ? "/admin" : "/reviewer");

export function SignInForm() {
  const router = useRouter();
  const [me, setMe] = useState<Me>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ me: Me }>("/me").then((r) => setMe(r.me), () => {}); }, []);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError(""); setBusy(true);
    try {
      const { role } = await api<{ role: string }>("/sign-in", { body: { email: f.get("email"), password: f.get("password") } });
      router.push(home(role));
    } catch (x) { setError(signInError(x)); setBusy(false); }
  };

  if (me) return (
    <div role="status">
      <p className="text-2xl font-bold text-forest-deep">You’re signed in as {me.name}</p>
      <div className="mt-6 grid gap-3"><Button asChild size="lg"><Link href={home(me.role)}>Open my dashboard <ArrowRight data-arrow /></Link></Button><Button variant="outline" size="lg" onClick={() => signOut().then(() => setMe(null), (x) => setError(messageOf(x)))}><LogOut /> Sign out</Button></div>
      {error && <p role="alert" className="mt-4 font-medium text-[#8c3413]">{error}</p>}
    </div>
  );
  return (
    <form onSubmit={send} className="grid gap-5">
      <Field><FieldLabel htmlFor="s-email">Email</FieldLabel><Input id="s-email" name="email" type="email" required autoComplete="username" /></Field>
      <Field><FieldLabel htmlFor="s-pass">Password</FieldLabel><PasswordInput id="s-pass" name="password" required autoComplete="current-password" /></Field>
      {error && <p role="alert" className="rounded-leaf-xs bg-rust-soft px-4 py-3 font-medium text-[#8c3413]">{error}</p>}
      <Button size="lg" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight data-arrow /></Button>
      <Dialog>
        <DialogTrigger asChild><Button type="button" variant="link" className="h-11 justify-self-start px-0">I forgot my password</Button></DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>Get a new password</DialogTitle><DialogDescription>Ask a PhylloVex administrator. They check that it’s you, then give you a private link where you choose a new one.</DialogDescription></DialogHeader></DialogContent>
      </Dialog>
    </form>
  );
}
