"use client";
import { Link2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";
import { auth } from "@/lib/firebase";

export default function LinkShortener({ expanded, onToggle }: ToolProps) {
  const { copy: copyToClipboard } = useCopyToClipboard();
  const [longUrl, setLongUrl] = useState<string>("");
  const [shortUrl, setShortUrl] = useState<string>("");

  const shortenUrl = async () => {
    if (!longUrl.trim()) {
      toast.error("Please enter a URL");
      return;
    }

    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/shorten-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: longUrl, token }),
      });

      const data = await response.json();
      if (response.ok && data.url) {
        setShortUrl(data.url);
        toast.success("URL shortened successfully");
      } else {
        throw new Error("Failed to shorten URL");
      }
    } catch (error) {
      toast.error("Failed to shorten URL");
      console.error(error);
    }
  };
  return (
    <ToolCard
      title="Link Shortener"
      description="Shorten long URLs"
      icon={
        <div className="text-purple-400">
          <Link2 size={18} strokeWidth={1.75} />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="longUrl" className="label">
            Long URL
          </label>
          <input
            id="longUrl"
            type="url"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            placeholder="Enter URL to shorten"
            className="input"
          />
        </div>
        <button onClick={shortenUrl} className="btn-primary">
          Shorten URL
        </button>
        {shortUrl && (
          <div className="mt-4 rounded-lg border border-line/[0.08] bg-white/[0.03] p-4">
            <div className="flex justify-between items-center">
              <p className="text-sm font-medium break-all">{shortUrl}</p>
              <button
                onClick={() => copyToClipboard(shortUrl)}
                className="btn-primary btn-sm ml-2"
              >
                Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
