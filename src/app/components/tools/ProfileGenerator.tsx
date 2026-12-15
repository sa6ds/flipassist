"use client";
import { UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import { useCopyToClipboard } from "./useCopyToClipboard";

export default function ProfileGenerator({ expanded, onToggle }: ToolProps) {
  const { copy: copyToClipboard, label: copyLabel } = useCopyToClipboard();
  const [profileCount, setProfileCount] = useState<string>("1");
  const [profiles, setProfiles] = useState<string[]>([]);

  const generateProfiles = () => {
    const count = parseInt(profileCount);
    if (isNaN(count) || count < 1) {
      toast.error("Please enter a valid number");
      return;
    }

    const firstNames = [
      "John",
      "Jane",
      "Mike",
      "Sarah",
      "David",
      "Emma",
      "James",
      "Emily",
      "Michael",
      "Olivia",
    ];
    const lastNames = [
      "Smith",
      "Johnson",
      "Williams",
      "Brown",
      "Jones",
      "Garcia",
      "Miller",
      "Davis",
      "Rodriguez",
      "Martinez",
    ];
    const domains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"];
    const phonePrefix = ["917", "646", "212"];
    const streets = [
      "Main St",
      "Broadway",
      "Park Ave",
      "5th Ave",
      "Madison Ave",
    ];
    const cities = ["New York", "Brooklyn", "Queens", "Bronx", "Staten Island"];
    const states = ["NY", "NJ", "CT", "PA", "MA"];
    const zips = ["10001", "10002", "10003", "10004", "10005"];

    const generated: string[] = [];
    for (let i = 0; i < count; i++) {
      const firstName =
        firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const domain = domains[Math.floor(Math.random() * domains.length)];
      const prefix =
        phonePrefix[Math.floor(Math.random() * phonePrefix.length)];
      const street = streets[Math.floor(Math.random() * streets.length)];
      const city = cities[Math.floor(Math.random() * cities.length)];
      const state = states[Math.floor(Math.random() * states.length)];
      const zip = zips[Math.floor(Math.random() * zips.length)];

      generated.push(
        JSON.stringify(
          {
            firstName,
            lastName,
            email: `${firstName.toLowerCase()}${lastName.toLowerCase()}${Math.floor(
              Math.random() * 999,
            )}@${domain}`,
            phone: `${prefix}${Math.floor(Math.random() * 9000000) + 1000000}`,
            address: `${Math.floor(Math.random() * 999) + 1} ${street}`,
            city,
            state,
            zip,
          },
          null,
          2,
        ),
      );
    }

    setProfiles(generated);
    toast.success(`Generated ${count} profiles`);
  };
  return (
    <ToolCard
      title="Profile Generator"
      description="Generate random profiles for testing"
      icon={
        <div className="text-purple-400">
          <UserRound size={18} strokeWidth={1.75} />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="profileCount" className="label">
            Number of Profiles
          </label>
          <input
            id="profileCount"
            type="number"
            value={profileCount}
            onChange={(e) => setProfileCount(e.target.value)}
            placeholder="Enter number of profiles"
            className="input"
          />
        </div>
        <button onClick={generateProfiles} className="btn-primary">
          Generate Profiles
        </button>
        {profiles.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="font-semibold">Generated Profiles:</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => copyToClipboard(profiles.join("\n"))}
                  className="btn-primary btn-sm"
                >
                  {copyLabel}
                </button>
                <button
                  onClick={() => setProfiles([])}
                  className="btn-secondary btn-sm"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="h-[200px] w-full overflow-y-auto rounded-lg border border-line/[0.08] bg-white/[0.03] p-4">
              <div className="space-y-2">
                {profiles.map((profile, index) => (
                  <pre key={index} className="text-sm whitespace-pre-wrap">
                    {profile}
                  </pre>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
