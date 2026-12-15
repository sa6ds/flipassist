"use client";
import { Lock } from "lucide-react";
import { useState, useCallback } from "react";
import Header from "@/app/components/Header";
import { TwitterTimelineEmbed } from "react-twitter-embed";
import Link from "next/link";
import { CloseIcon } from "@/app/components/icons";
import { useUserData } from "@/app/hooks/useUserData";
import type { Monitor } from "@/app/types";

const defaultMonitors: Monitor[] = [
  { name: "SNKR_TWITR", twitter: "snkr_twitr" },
  { name: "SOLELINKS", twitter: "SOLELINKS" },
  { name: "Personalz4U", twitter: "personalz4u" },
  { name: "J23app", twitter: "J23app" },
];

interface MonitorItemProps {
  monitor: Monitor;
  index: number;
  removeMonitor: (index: number) => void;
}

const MonitorItem = ({ monitor, index, removeMonitor }: MonitorItemProps) => (
  <div className="card w-full overflow-hidden md:w-[420px]">
    <div className="flex items-center justify-between border-b border-line/[0.06] px-4 py-3">
      <h2 className="font-semibold text-fg">{monitor.name}</h2>
      <button
        className="btn-ghost btn-sm"
        onClick={() => removeMonitor(index)}
        aria-label={`Remove ${monitor.name}`}
      >
        <CloseIcon size={24} />
      </button>
    </div>
    <TwitterTimelineEmbed
      sourceType="profile"
      screenName={monitor.twitter}
      options={{ height: 600 }}
      tweetLimit={5}
    />
  </div>
);

export default function Monitors() {
  const [userEntry, setUserEntry] = useState("");
  const [monitors, setMonitors] = useState<Monitor[]>(defaultMonitors);
  const { isPro, loading: isLoading } = useUserData();

  const addMonitor = useCallback((userEntry: string) => {
    setMonitors((prevMonitors) => [
      { name: userEntry, twitter: userEntry },
      ...prevMonitors,
    ]);
  }, []);

  const removeMonitor = useCallback((index: number) => {
    setMonitors((prevMonitors) => prevMonitors.filter((_, i) => i !== index));
  }, []);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUserEntry(event.target.value);
  };

  const handleAddMonitor = () => {
    const twitterUsernameRegex = /^[a-zA-Z0-9_]{4,15}$/;
    if (!twitterUsernameRegex.test(userEntry)) {
      alert("Invalid Twitter username");
    } else if (
      monitors.some((m) => m.twitter.toLowerCase() === userEntry.toLowerCase())
    ) {
      alert("Username already exists");
    } else {
      addMonitor(userEntry);
      setUserEntry("");
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") handleAddMonitor();
  };

  return (
    <>
      <Header
        pageTitle="Monitors"
        description="Follow restock and release accounts in one place."
      />

      {/* Main Content - Blurred for non-pro users */}
      <div
        className={`${
          !isPro ? "opacity-20 pointer-events-none" : ""
        } relative flex-1`}
      >
        <div className="mx-5 sm:mx-8 my-6 flex max-w-md gap-2">
          <input
            className="input"
            aria-label="Twitter username"
            placeholder="Add a Twitter username"
            value={userEntry}
            onChange={handleInputChange}
            onKeyUp={handleKeyPress}
          />
          <button className="btn-primary" onClick={handleAddMonitor}>
            Add
          </button>
        </div>
        <div className="mx-5 sm:mx-8 mb-12 flex flex-wrap gap-6">
          {monitors.map((monitor, index) => (
            <MonitorItem
              key={monitor.name}
              monitor={monitor}
              index={index}
              removeMonitor={removeMonitor}
            />
          ))}
        </div>
      </div>

      {/* Premium Overlay */}
      {!isPro && !isLoading && (
        <div className="fixed inset-0 md:left-[240px] z-40 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-bg/70 backdrop-blur-md" />
          <div className="relative z-10 flex flex-col items-center justify-center p-6 w-[90%] sm:w-full max-w-xl">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/15">
              <Lock size={28} className="text-purple-300" />
            </div>
            <h2 className="mb-2 w-full text-center text-2xl font-bold text-fg">
              Monitor Updates
            </h2>
            <p className="text-fg-muted text-center mb-8 w-full max-w-sm">
              Stay ahead of the competition with real-time updates from popular
              sneaker accounts. Never miss a drop with our premium monitoring
              features.
            </p>
            <Link href="/upgrade" className="btn-primary px-6">
              Upgrade to Pro
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
