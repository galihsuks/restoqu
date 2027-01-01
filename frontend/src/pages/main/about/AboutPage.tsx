import { publicPages } from "@/constants/seo";
import {
  ArrowUpRight,
  AtSign,
  CodeXml,
  Database,
  Mail,
  MessageCircle,
  Monitor,
  Server,
} from "lucide-react";
import { Hero } from "@/components/ui/Hero";
import { Heading, Section } from "@/components/ui/Section";
import { usePageMeta } from "@/hooks/usePageMeta";

const stack = [
  {
    label: "Frontend",
    icon: Monitor,
    tools: "React, TypeScript, Vite, Tailwind CSS, TanStack Query and Zustand",
  },
  { label: "Backend", icon: Server, tools: "Node.js, Express, TypeScript and Zod" },
  { label: "Database", icon: Database, tools: "MongoDB and Mongoose" },
];

const contacts = [
  {
    label: "Email",
    icon: Mail,
    value: "galih8.4.2001@gmail.com",
    href: "mailto:galih8.4.2001@gmail.com",
  },
  {
    label: "WhatsApp",
    icon: MessageCircle,
    value: "+62 819-0526-6517",
    href: "https://wa.me/6281905266517",
  },
  { label: "GitHub", icon: CodeXml, value: "galihsuks", href: "https://github.com/galihsuks" },
  {
    label: "Instagram",
    icon: AtSign,
    value: "@galihsuks_",
    href: "https://www.instagram.com/galihsuks_/",
  },
];

export const AboutPage = () => {
  usePageMeta({ ...publicPages["/about"], path: "/about" });
  return (
    <>
      <Hero title="About Restoqu" eyebrow="Portfolio project" />
      <Section>
        <div className="grid items-start gap-8 menu:grid-cols-[1.35fr_1fr] menu:gap-10">
          <div className="min-w-0 space-y-8">
            <section className="space-y-3">
              <Heading>From a class project to a portfolio</Heading>
              <p className="text-xs menu:text-sm leading-6 menu:leading-7 text-muted">
                I’m <strong className="font-semibold text-secondary">Galih Sukmamukti</strong>. I
                started Restoqu as a university assignment and revisited it to show how I build a
                full-stack ordering app, from browsing the menu to managing stock and tracking
                orders.
              </p>
              <p className="border-l-2 border-primary bg-light px-4 py-3 text-xs menu:text-sm leading-5 menu:leading-6 text-secondary">
                This is a demo. Orders are simulated and no food will be delivered. Please use
                sample details and do not send any payments.
              </p>
            </section>
            <section className="space-y-4">
              <Heading>Tech stack</Heading>
              <dl className="divide-y divide-line">
                {stack.map(({ label, icon: Icon, tools }) => (
                  <div key={label} className="py-4 first:pt-0 flex gap-3">
                    <div>
                      <Icon aria-hidden="true" className="mt-1 size-4 menu:size-5 text-primary" />
                    </div>
                    <div className="text-xs menu:text-sm">
                      <p className="font-semibold mb-1">{label}</p>
                      <p className="text-muted">{tools}</p>
                    </div>
                  </div>
                ))}
              </dl>
            </section>
          </div>
          <aside className="min-w-0 rounded-3xl bg-secondary p-5 text-surface menu:p-7">
            <h2 className="font-display text-2xl">Get in touch</h2>
            <p className="mt-2 text-xs menu:text-sm leading-6 text-surface/80">
              Have feedback on Restoqu or a project in mind? I’d love to hear from you.
            </p>
            <ul className="my-5 divide-y divide-surface/15">
              {contacts.map(({ label, icon: Icon, value, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith("https:") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 py-3 hover:text-accent"
                  >
                    <Icon aria-hidden="true" className="size-4 menu:size-5 shrink-0 text-accent" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] menu:text-xs text-surface/70">
                        {label}
                      </span>
                      <span className="text-xs menu:text-sm font-medium wrap-anywhere">
                        {value}
                      </span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="https://galihsuks.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-surface px-4 py-3 text-xs menu:text-sm font-semibold text-secondary hover:bg-accent"
            >
              View my portfolio <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </aside>
        </div>
      </Section>
    </>
  );
};
