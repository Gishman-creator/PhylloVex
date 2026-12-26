"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { PasswordInput } from "@/components/site/password-input";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { api, messageOf } from "@/lib/api";

/** Chooses a password, signs the person in and opens their dashboard. */
export function NewPassword({ path, token }: { path: string; token?: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== again) return setError("The two passwords are different.");
    setError(""); setBusy(true);
    try {
      const { role } = await api<{ role: string }>(path, { body: { password, token } });
      router.replace(role === "Administrator" ? "/admin" : "/reviewer");
    } catch (x) { setError(messageOf(x)); setBusy(false); }
  };
  return (
    <form onSubmit={send} className="grid gap-5">
      <Field><FieldLabel htmlFor="n-pass">New password</FieldLabel><PasswordInput id="n-pass" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /><p className="text-[0.95rem] text-muted-foreground">At least 10 characters. A few words together work well.</p></Field>
      <Field><FieldLabel htmlFor="n-again">Type it again</FieldLabel><PasswordInput id="n-again" required autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></Field>
      {error && <p role="alert" className="rounded-leaf-xs bg-rust-soft px-4 py-3 font-medium text-[#8c3413]">{error}</p>}
      <Button size="lg" disabled={busy}>Save and open my dashboard <ArrowRight data-arrow /></Button>
    </form>
  );
}
