"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";
import MailIcon from "@/app/assets/icons/tools/MailIcon";

export default function GmailDotTrick({ expanded, onToggle }: ToolProps) {
  const { copy: copyToClipboard, label: copyLabel } = useCopyToClipboard();
  const [email, setEmail] = useState("");
  const [dotTrickEmails, setDotTrickEmails] = useState<string[]>([]);

  const generateDotTrickEmails = () => {
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    const [username, domain] = email.split("@");
    if (!username || !domain) return;

    const dotTrickEmails: string[] = [];

    // Original dot trick
    for (let i = 1; i < username.length; i++) {
      let modified = username.slice(0, i) + "." + username.slice(i);
      if (!dotTrickEmails.includes(`${modified}@${domain}`)) {
        dotTrickEmails.push(`${modified}@${domain}`);
      }
    }

    // Plus trick (Gmail specific)
    dotTrickEmails.push(`${username}+1@${domain}`);
    dotTrickEmails.push(`${username}+shop@${domain}`);
    dotTrickEmails.push(`${username}+order@${domain}`);

    setDotTrickEmails(dotTrickEmails);
  };
  return (
    <ToolCard
      title="Gmail Dot Trick"
      description="Generate Gmail variations using the dot trick"
      icon={
        <div className="text-purple-500">
          <MailIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700"
          >
            Gmail Address
          </label>
          <input
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your Gmail address"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <button
          onClick={generateDotTrickEmails}
          className="min-w-[144px] text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
        >
          Generate Dot Trick Emails
        </button>
        {dotTrickEmails.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold">Dot Trick Variations:</h4>
              <div className="space-x-2">
                <button
                  onClick={() => copyToClipboard(dotTrickEmails.join("\n"))}
                  className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setDotTrickEmails([])}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full rounded-md border p-4 overflow-y-auto">
              <div className="space-y-2">
                {dotTrickEmails.map((email, index) => (
                  <p key={index} className="text-sm">
                    {email}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
