"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import { useUser } from "@/app/hooks/useUser";
import { signInWithGoogle, signOutUser } from "@/lib/auth";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

function Navbar() {
  const router = useRouter();
  const user = useUser();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
      router.push("/");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled
          ? "border-line/[0.08] bg-bg/70 backdrop-blur-xl"
          : "border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center px-5">
        <Logo />
        <div className="ml-10 hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-1.5 text-[13px] text-fg-muted transition-colors hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <button onClick={handleLogout} className="btn-ghost">
                Log out
              </button>
              <Link href="/dashboard" className="btn-primary">
                Open app
              </Link>
            </>
          ) : (
            <>
              <button onClick={handleLogin} className="btn-ghost">
                Log in
              </button>
              <button onClick={handleLogin} className="btn-primary">
                Get started
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
