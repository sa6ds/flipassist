"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";
import { auth } from "@/lib/firebase";
import LinkIcon from "@/app/assets/icons/tools/LinkIcon";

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
        <div className="text-purple-500">
          <LinkIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="longUrl"
            className="block text-sm font-medium text-gray-700"
          >
            Long URL
          </label>
          <input
            id="longUrl"
            type="url"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            placeholder="Enter URL to shorten"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <button
          onClick={shortenUrl}
          className="min-w-[144px] text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
        >
          Shorten URL
        </button>
        {shortUrl && (
          <div className="mt-4 p-4 bg-gray-100 rounded-md">
            <div className="flex justify-between items-center">
              <p className="text-sm font-medium break-all">{shortUrl}</p>
              <button
                onClick={() => copyToClipboard(shortUrl)}
                className="ml-2 px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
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
