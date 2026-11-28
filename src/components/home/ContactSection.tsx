import { ArchitectureArtwork } from "./ArchitectureArtwork";
import { ArrowUpRight, Award, Globe, Mail, MessageCircle } from "lucide-react";

const contacts = [
  {
    icon: Mail,
    label: "Email",
    detail: "ganesh6kumaran@gmail.com",
    href: "mailto:ganesh6kumaran@gmail.com",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    detail: "+91 89038 35974",
    href: "https://wa.me/918903835974",
  },
  {
    icon: Globe,
    label: "Portfolio",
    detail: "View my work",
    href: "https://portfolio-ganesh-12.vercel.app/",
  },
];

export function ContactSection() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="scroll-mt-24 border-t border-sky-200/10 px-4 pb-24 pt-20 sm:px-6 sm:pb-28">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[1.75rem] border border-sky-200/15 bg-[#0b1324] lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 bg-gradient-to-br from-[#151e36] to-[#0a1220] p-6 sm:p-10 lg:p-12">
          <h2 id="contact-title" className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Get in touch
          </h2>
          <div className="mt-7 flex items-center gap-4">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl border border-sky-300/20 bg-sky-300/10 text-sm font-semibold text-sky-100">
              GK
            </span>
            <div>
              <p className="text-lg font-semibold leading-snug text-white">Ganesh Kumaaran S</p>
              <p className="mt-1 text-sm text-slate-300">Full Stack AI Engineer · Designed and built this showcase</p>
            </div>
          </div>

          <ul className="mt-5 grid gap-2 text-sm text-slate-300" aria-label="Certifications">
            <li className="flex gap-2">
              <Award className="mt-0.5 size-4 shrink-0 text-sky-300" aria-hidden="true" />
              AWS Certified Developer – Associate
            </li>
            <li className="flex gap-2">
              <Award className="mt-0.5 size-4 shrink-0 text-violet-300" aria-hidden="true" />
              Microsoft Certified: Azure AI Fundamentals
            </li>
          </ul>

          <div className="mt-8 grid gap-2">
            {contacts.map(({ icon: Icon, label, detail, href }) => {
              const external = href.startsWith("https:");
              return (
                <a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="group grid grid-cols-[2.25rem_minmax(0,1fr)_1rem] items-center gap-3 rounded-xl border border-white/10 bg-slate-950/40 p-3 transition hover:border-sky-300/40 hover:bg-sky-300/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-sky-300/10 text-sky-200">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-white">{label}</span>
                    <span className="block break-words text-sm text-slate-300">{detail}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-sky-200/70 group-hover:text-sky-100" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="relative hidden min-h-72 overflow-hidden border-t border-sky-200/10 md:block lg:border-l lg:border-t-0">
          <ArchitectureArtwork />
        </div>
      </div>
    </footer>
  );
}
