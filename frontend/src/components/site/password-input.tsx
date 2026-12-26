"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PasswordInput(props: ComponentProps<typeof Input>) {
  const [shown, setShown] = useState(false);
  return <div className="relative"><Input {...props} type={shown ? "text" : "password"} className="pr-14" /><Button type="button" variant="ghost" size="icon" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)} className="absolute top-1/2 right-1 size-10 -translate-y-1/2">{shown ? <EyeOff /> : <Eye />}</Button></div>;
}
