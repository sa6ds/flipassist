"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, LogOut, Menu, Search, X } from "lucide-react";
import { SidebarData } from "./SidebarData";
import CommandPalette from "./CommandPalette";
import Logo from "./Logo";
import { FREE_ITEM_LIMIT } from "@/app/constants";
import { useUserData } from "@/app/hooks/useUserData";
import { signOutUser } from "@/lib/auth";

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userData, isPro, loading } = useUserData();
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const itemCount = userData?.products?.length ?? 0;

  // Close the mobile drawer whenever the route changes.
  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Cmd+K / Ctrl+K toggles quick search, unless another dialog is open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey))
        return;
      event.preventDefault();
      setIsSearchOpen(
        (open) => !open && !document.querySelector('[role="dialog"]'),
      );
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSearch = () => {
    setIsOpen(false);
    setIsSearchOpen(true);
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
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center border-b border-line/[0.06] bg-bg/80 px-4 backdrop-blur-xl md:hidden">
        <button
          className="btn-ghost -ml-2 h-10 w-10 p-0"
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
          aria-expanded={isOpen}
        >
          <Menu size={18} aria-hidden="true" />
        </button>
        <div className="ml-2">
          <Logo />
        </div>
        <button
          className="btn-ghost -mr-2 ml-auto h-10 w-10 p-0"
          onClick={openSearch}
          aria-label="Search"
        >
          <Search size={18} aria-hidden="true" />
        </button>
      </div>

      {/* `invisible` keeps the closed mobile drawer out of the tab order. */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col border-r border-line/[0.06] bg-bg transition-[transform,visibility] duration-300 ease-out md:visible md:translate-x-0 ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between pl-5 pr-3">
          <Logo />
          <button
            className="btn-ghost h-10 w-10 p-0 md:hidden"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <button
          onClick={openSearch}
          className="mx-3 mb-2 mt-1 flex h-9 shrink-0 items-center gap-2.5 rounded-lg border border-line/[0.08] bg-white/[0.03] px-2.5 text-[13px] text-fg-muted transition-colors hover:border-line/[0.14] hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/60"
        >
          <Search size={15} aria-hidden="true" />
          Search
          <kbd className="kbd ml-auto hidden md:inline-flex">⌘K</kbd>
        </button>

        <nav
          aria-label="Main"
          className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 pb-4 pt-3"
        >
          {SidebarData.map(({ heading, items }) => (
            <div key={heading}>
              <p className="px-2.5 pb-1.5 text-xs font-semibold text-fg-subtle">
                {heading}
              </p>
              <ul className="space-y-0.5">
                {items.map(({ title, Icon, path }) => {
                  const active = pathname === path;
                  return (
                    <li key={path}>
                      <Link
                        href={path}
                        aria-current={active ? "page" : undefined}
                        className={`group flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500/60 md:h-9 ${
                          active
                            ? "bg-purple-500/[0.12] text-fg"
                            : "text-fg-muted hover:bg-white/[0.04] hover:text-fg"
                        }`}
                      >
                        <Icon
                          size={17}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className={`shrink-0 transition-colors ${
                            active
                              ? "text-purple-300"
                              : "text-fg-subtle group-hover:text-fg-muted"
                          }`}
                        />
                        {title}
                        {path === "/inventory" && itemCount > 0 && (
                          <span
                            className={`ml-auto text-xs tabular-nums ${
                              active ? "text-purple-200" : "text-fg-subtle"
                            }`}
                          >
                            {itemCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Wait for the plan to load so Pro users never see this flash. */}
        {!loading && user && !isPro && (
          <Link
            href="/upgrade"
            className="group mx-3 mb-3 shrink-0 rounded-lg border border-line/[0.08] bg-surface p-3 transition-colors hover:border-purple-500/40"
          >
            <div className="flex items-center justify-between text-xs text-fg-muted">
              <span>Free plan</span>
              <span className="tabular-nums">
                {itemCount} of {FREE_ITEM_LIMIT} items
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-purple-500"
                style={{
                  width: `${Math.min(100, (itemCount / FREE_ITEM_LIMIT) * 100)}%`,
                }}
              />
            </div>
            <p className="mt-3 flex items-center justify-between text-[13px] font-semibold text-fg">
              Upgrade to Pro
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="text-fg-subtle transition-colors group-hover:text-purple-300"
              />
            </p>
          </Link>
        )}

        {user && (
          <div className="flex shrink-0 items-center gap-2.5 border-t border-line/[0.06] py-3 pl-4 pr-3">
            {user.photoURL ? (
              <Image
                src={user.photoURL}
                className="h-8 w-8 shrink-0 rounded-full ring-1 ring-line/10"
                width={32}
                height={32}
                alt=""
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-500/20 text-xs font-bold text-purple-200">
                {(user.displayName ?? user.email)?.[0]?.toUpperCase() ?? "?"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-fg">
                {user.displayName ?? user.email}
              </p>
              {!loading && (
                <p
                  className={`text-xs ${isPro ? "text-purple-300" : "text-fg-subtle"}`}
                >
                  {isPro ? "Pro plan" : "Free plan"}
                </p>
              )}
            </div>
            <button
              className="btn-ghost h-9 w-9 shrink-0 p-0"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>

      {isSearchOpen && (
        <CommandPalette
          products={userData?.products ?? []}
          onClose={() => setIsSearchOpen(false)}
        />
      )}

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
