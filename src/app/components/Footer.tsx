import Link from "next/link";

const LINKS = [
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "https://discord.gg/ewTSMprYdg", label: "Discord", external: true },
  { href: "https://twitter.com/flipassist/", label: "Twitter", external: true },
];

function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-[13px] text-fg-subtle sm:flex-row sm:items-center">
      <p>© {new Date().getFullYear()} flipassist</p>
      <div className="flex gap-5 sm:ml-auto">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            {...(link.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="transition-colors hover:text-fg"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}

export default Footer;
