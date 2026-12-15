"use client";
import Link from "next/link";
import React, { useState } from "react";
import { SidebarData } from "./SidebarData";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { useUser } from "@/app/hooks/useUser";
import { signOutUser } from "@/lib/auth";
import ArrowIcon from "@/app/assets/icons/sidebar/ArrowIcon";

function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const user = useUser();

  const handleLogout = async () => {
    try {
      await signOutUser();
      router.push("/");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <button
        className="fixed left-2 top-1/2 -translate-y-1/2 z-[60] md:hidden bg-white p-1.5 h-16 rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 transition-all duration-300 flex items-center justify-center"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          transform: `translate(${isOpen ? "246px" : "0"}, -50%)`,
          transition: "transform 0.3s ease-in-out",
        }}
      >
        <ArrowIcon isOpen={isOpen} />
      </button>

      {/* SIDEBAR with slide animation */}
      <div
        className={`fixed z-50 bg-white h-screen w-[250px] transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-full border-r-[1px] border-gray-200">
          <div className="flex mt-10 gap-3 flex-row ml-9">
            <Link href="/" className="flex gap-3">
              <div className="bg-purple-500 p-3 rounded-[18px]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="white"
                  width={15}
                  height={15}
                  className="bi bi-box-fill"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M15.528 2.973a.75.75 0 0 1 .472.696v8.662a.75.75 0 0 1-.472.696l-7.25 2.9a.75.75 0 0 1-.557 0l-7.25-2.9A.75.75 0 0 1 0 12.331V3.669a.75.75 0 0 1 .471-.696L7.443.184l.004-.001.274-.11a.75.75 0 0 1 .558 0l.274.11.004.001 6.971 2.789Zm-1.374.527L8 5.962 1.846 3.5 1 3.839v.4l6.5 2.6v7.922l.5.2.5-.2V6.84l6.5-2.6v-.4l-.846-.339Z"
                  />
                </svg>
              </div>
              <h1 className="text-slate-900 font-bold tracking-tighter text-2xl my-auto">
                flipassist
              </h1>
            </Link>
          </div>

          <ul className="mt-10 space-y-1 px-4">
            {SidebarData.map((item) => {
              const active = pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-purple-50 text-purple-700"
                        : "text-slate-600 hover:bg-gray-50 hover:text-slate-900"
                    }`}
                  >
                    <span
                      className={active ? "text-purple-600" : "text-gray-400"}
                    >
                      {item.icon}
                    </span>
                    {item.title}
                    {item.new && (
                      <span className="pill ml-auto bg-purple-100 px-2 text-[10px] text-purple-600">
                        New
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* SIDE BAR FOOTER */}
          {user ? (
            <div>
              <div className="absolute bottom-0 flex h-16 w-full items-center border-t border-gray-100 text-sm">
                <div className="ml-6 justify-center">
                  <Image
                    src={user.photoURL ?? ""}
                    className="w-8 rounded-full"
                    width={40}
                    height={40}
                    alt="profile"
                  ></Image>
                </div>
                <div className="ml-5">
                  <div className="max-w-[160px] truncate">
                    <h2 className="text-xs text-gray-500">Signed in as</h2>
                    <h1 className="font-semibold text-slate-900">
                      {user.displayName}
                    </h1>
                  </div>
                </div>

                <button
                  className="btn-ghost btn-sm my-auto ml-auto mr-5"
                  onClick={handleLogout}
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="currentColor"
                    className="bi bi-box-arrow-in-right"
                    viewBox="0 0 16 16"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6 3.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 0-1 0v2A1.5 1.5 0 0 0 6.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-8A1.5 1.5 0 0 0 5 3.5v2a.5.5 0 0 0 1 0v-2z"
                    />
                    <path
                      fillRule="evenodd"
                      d="M11.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 1 0-.708.708L10.293 7.5H1.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="absolute bottom-0 flex h-16 w-full items-center border-t border-gray-100 text-sm">
                <div className="rounded-lg px-6 py-1.5 mx-auto justify-center">
                  <Link className="" href="/">
                    You are logged out
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Optional: Add overlay when sidebar is open on mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

export default Sidebar;
