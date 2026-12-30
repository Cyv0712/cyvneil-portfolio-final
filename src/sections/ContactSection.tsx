import { useRef, useState } from "react";
import { Check, Copy, Download, Facebook, Github, Linkedin, MapPin } from "lucide-react";
import { contactBlurb, site } from "../data/site";
import { useSpelled } from "../lib/useSpelled";

const SOCIALS = [
  { label: "LinkedIn", href: site.social.linkedin, Icon: Linkedin },
  { label: "GitHub", href: site.social.github, Icon: Github },
  { label: "Facebook", href: site.social.facebook, Icon: Facebook },
];

export default function ContactSection() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const spelled = useSpelled();
  const timer = useRef(0);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(site.email);
    setCopiedEmail(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section id="contact" data-shape="talk" data-xray="contact" className="page-x flex min-h-svh flex-col justify-end gap-8 pb-6 pt-8">
      <h2
        className={`display flex-1 content-center text-[clamp(3.5rem,min(19vw,21svh),18rem)] leading-[0.86] ${
          spelled ? "opacity-0" : ""
        }`}
      >
        <span data-talk className="block w-max">
          Let&rsquo;s
        </span>{" "}
        <span data-talk className="block w-max">
          talk
        </span>
      </h2>

      <p className="max-w-xl text-lg text-bone/80 md:text-2xl">{contactBlurb}</p>
      <a
        href={`mailto:${site.email}`}
        className="display break-all text-[clamp(1.35rem,5.4vw,5.5rem)] leading-tight underline decoration-mango decoration-2 underline-offset-8 transition-colors hover:text-mango"
      >
        {site.email}
      </a>
      <div className="flex flex-wrap gap-3">
        <a href={`mailto:${site.email}`} className="button-primary">
          Email Me
        </a>
        <button type="button" onClick={handleCopyEmail} className="button-ghost cursor-pointer gap-2">
          {copiedEmail ? <Check className="size-5" /> : <Copy className="size-5" />}
          {copiedEmail ? "Copied!" : "Copy Email"}
        </button>
        <a href={site.resume} download className="button-ghost gap-2">
          <Download className="size-5" aria-hidden /> Download Resume
        </a>
      </div>

      <footer className="flex flex-col gap-3 border-t border-bone/20 pt-4 md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2 text-bone/70">
          <MapPin className="size-4" aria-hidden />
          {site.location}
        </span>
        <div className="flex gap-6">
          {SOCIALS.map(({ label, href, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="nav-link gap-2">
              <Icon className="size-4" aria-hidden />
              {label}
            </a>
          ))}
        </div>
        <p className="text-sm text-bone/50">
          © {new Date().getFullYear()} {site.fullName}
        </p>
      </footer>
    </section>
  );
}
