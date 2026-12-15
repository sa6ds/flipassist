"use client";
import { Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";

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
        <div className="text-purple-400">
          <Mail size={18} strokeWidth={1.75} />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="label">
            Gmail Address
          </label>
          <input
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your Gmail address"
            className="input"
          />
        </div>
        <button onClick={generateDotTrickEmails} className="btn-primary">
          Generate Dot Trick Emails
        </button>
        {dotTrickEmails.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="font-semibold">Dot Trick Variations:</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => copyToClipboard(dotTrickEmails.join("\n"))}
                  className="btn-primary btn-sm"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setDotTrickEmails([])}
                  className="btn-secondary btn-sm"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full overflow-y-auto rounded-lg border border-line/[0.08] bg-white/[0.03] p-4">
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
