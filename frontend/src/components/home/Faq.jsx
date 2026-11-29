import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Who are you?", a: "I'm Sidharth Bajoji, a software developer based in Austin, Texas. I enjoy building applications, working with data, and figuring out how things work. Most of my projects start with a problem I'm curious about and end with something I can actually use or share with others." },
  { q: "What are you studying?", a: "Information Systems at Texas State University. My cumulative GPA is 3.50, and my Information Systems coursework GPA is 3.88. I expect to graduate in December 2027." },
  { q: "What kind of problems interest you?", a: "I enjoy problems that involve building useful software, organizing complex data, or connecting different systems. I'm especially interested in full-stack engineering, backend development, data systems, and practical applications of AI." },
  { q: "What matters to you when building software?", a: "I care about how a product works behind the interface as much as how it looks. Security, maintainability, performance, and a thoughtful user experience are things I try to consider from the beginning." },
  { q: "Which project should I explore first?", a: "Start with BevSense if you're interested in software connected to real-world hardware and data. Unlink explores privacy-focused community platforms, while StudySpace shows my approach to full-stack development and database-backed applications." },
  { q: "What are you looking for right now?", a: "I'm interested in 2027 internships and early-career opportunities where I can contribute to meaningful software, learn from experienced engineers, and keep developing my skills in software engineering, data, and applied AI." },
  { q: "What do you do outside of coding?", a: "I listen to a lot of music, enjoy traveling, and like taking photographs of interesting things I come across. My Apple Music profile and the photos near the bottom of this site probably explain this better than another paragraph would." },
  { q: "What's usually playing while you work?", a: "Music. The genre depends on what I'm working on, although debugging sometimes requires a little silence." },
];

export const Faq = () => (
  <Accordion type="single" collapsible className="mx-auto max-w-3xl" data-testid="home-faq">
    {faqs.map((f, i) => (
      <AccordionItem key={f.q} value={`f${i}`} className="border-ink/15">
        <AccordionTrigger className="py-6 text-left text-xl font-semibold hover:no-underline sm:text-2xl" data-testid={`faq-trigger-${i}`}>
          {f.q}
        </AccordionTrigger>
        <AccordionContent className="pb-6 text-lg text-ink/75">{f.a}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
);
