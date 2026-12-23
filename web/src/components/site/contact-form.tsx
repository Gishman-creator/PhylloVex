"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { MailCheck, Send } from "lucide-react";
import { motion } from "@/components/motion";
import { Pick } from "@/components/pick";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const ROLES = ["Farmer", "Farm adviser or agronomist", "Researcher or teacher", "Possible partner", "Someone else"].map((r) => ({ value: r, label: r }));

export function ContactForm() {
  const [done, setDone] = useState(false);
  const [role, setRole] = useState("Farmer");
  return (
    <Card size="lg"><CardContent>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-10">
            <span className="grid size-16 place-items-center rounded-leaf-sm bg-sprout text-forest-deep"><MailCheck className="size-8" /></span>
            <CardTitle className="mt-6">The form works, but nothing was sent</CardTitle><CardDescription className="mt-2">This is a design preview, so your message was not saved or sent.</CardDescription>
            <Button variant="outline" className="mt-6" onClick={() => setDone(false)}>Back to the form</Button>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
            <Badge variant="waiting" className="mb-6 h-auto min-h-7 py-1 whitespace-normal">Design preview: messages aren’t sent yet</Badge>
            <FieldGroup className="gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field><FieldLabel htmlFor="c-name">Your name</FieldLabel><Input id="c-name" required autoComplete="name" /></Field>
                <Field><FieldLabel htmlFor="c-email">Email</FieldLabel><Input id="c-email" type="email" required autoComplete="email" /></Field>
              </div>
              <Field><FieldLabel htmlFor="c-role">I am a</FieldLabel><Pick id="c-role" value={role} onChange={setRole} options={ROLES} /></Field>
              <Field><FieldLabel htmlFor="c-msg">Message</FieldLabel><Textarea id="c-msg" required /></Field>
            </FieldGroup>
            <Button size="lg" className="mt-7">Send message <Send data-arrow /></Button>
          </motion.form>
        )}
      </AnimatePresence>
    </CardContent></Card>
  );
}
