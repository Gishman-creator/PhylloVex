"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const QA = [
  ["Can I use PhylloVex today?", "Not yet. The website and the dashboards work, but only with sample data. The farmers’ phone app is still being built."],
  ["Will it work without internet?", "That is the plan. The phone checks the photo itself and saves the report until signal returns."],
  ["What if the app gets it wrong?", "It is designed to say when it isn’t sure. A trained reviewer must also confirm a problem before neighbours are warned."],
  ["Who are the reviewers?", "People who know crops and are approved by PhylloVex. They show proof of their training, pass a photo test and do a trial first. Anyone can apply."],
  ["Which countries will it work in?", "Any country, one at a time. Each one opens when its crops, languages, advice and reviewers are ready."],
  ["Which crops will it cover first?", "Three to five serious problems, chosen with a plant health expert. Maize, beans, cassava and coffee are the crops we are looking at."],
  ["Who can see where my farm is?", "Neighbours would only see a rough distance and direction. They would never see your name or exact location."],
];

export function Faq() {
  return (
    <Accordion type="single" collapsible defaultValue="0">
      {QA.map(([q, a], i) => <AccordionItem key={q} value={String(i)}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent><p className="max-w-[60ch]">{a}</p></AccordionContent></AccordionItem>)}
    </Accordion>
  );
}
