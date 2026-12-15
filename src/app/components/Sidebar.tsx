"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SidebarData } from "./SidebarData";
import Logo from "./Logo";
import { useUserData } from "@/app/hooks/useUserData";
import { signOutUser } from "@/lib/auth";

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isPro } = useUserData();
  const [isOpen, setIsOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setIsOpen(false), [pathname]);

  const handleLogout = async () => {
    try {
      await signOutUser();
      router.push("/");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center border-b border-line/[0.06] bg-bg/80 px-4 backdrop-blur-xl md:hidden">
        <button
          className="btn-ghost -ml-2 h-9 w-9 p-0"
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <div className="ml-2">
          <Logo href="/dashboard" />
        </div>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-line/[0.06] bg-bg transition-transform duration-300 ease-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center px-5">
          <Logo href="/dashboard" />
          {isPro && (
            <span className="pill ml-auto bg-purple-500/15 text-purple-200 ring-purple-400/30">
              Pro
            </span>
          )}
        </div>

        <p className="eyebrow px-5 pb-2 pt-4">Workspace</p>
        <nav className="flex-1 overflow-y-auto px-3">
          <ul className="space-y-0.5">
            {SidebarData.map((item) => {
              const active = pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-semibold transition-colors ${
                      active
                        ? "bg-white/[0.06] text-fg"
                        : "text-fg-muted hover:bg-white/[0.03] hover:text-fg"
                    }`}
                  >
                    {active && (
                      <span className="absolute -left-3 h-4 w-[3px] rounded-r-full bg-purple-500 shadow-[0_0_12px_rgb(168_85_247)]" />
                    )}
                    <span
                      className={
                        active
                          ? "text-purple-300"
                          : "text-fg-subtle group-hover:text-fg-muted"
                      }
                    >
                      {item.icon}
                    </span>
                    {item.title}
                    {item.new && (
                      <span className="pill ml-auto bg-purple-500/10 px-1.5 text-[10px] text-purple-300 ring-purple-500/20">
                        New
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {!isPro && user && (
          <Link
            href="/upgrade"
            className="group mx-3 mb-3 rounded-lg border border-purple-500/20 bg-gradient-to-b from-purple-500/10 to-transparent p-3 transition-colors hover:border-purple-500/40"
          >
            <p className="text-[13px] font-semibold text-fg">Upgrade to Pro</p>
            <p className="mt-0.5 text-xs text-fg-muted">
              Unlimited items, CSV import and monitors.
            </p>
          </Link>
        )}

        <div className="flex items-center gap-3 border-t border-line/[0.06] px-4 py-3">
          {user ? (
            <>
              {user.photoURL ? (
                <Image
                  src={user.photoURL}
                  className="h-7 w-7 rounded-full ring-1 ring-line/10"
                  width={28}
                  height={28}
                  alt=""
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-500/20 text-xs font-bold text-purple-200">
                  {user.displayName?.[0] ?? "?"}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-fg">
                  {user.displayName}
                </p>
                <p className="truncate text-[11px] text-fg-subtle">
                  {user.email}
                </p>
              </div>
              <button
                className="btn-ghost h-8 w-8 p-0"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
              </button>
            </>
          ) : (
            <Link href="/" className="text-[13px] text-fg-muted">
              You are logged out
            </Link>
          )}
        </div>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

export default Sidebar;
