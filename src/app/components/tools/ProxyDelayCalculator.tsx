"use client";
import { Timer } from "lucide-react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";

export default function ProxyDelayCalculator({
  expanded,
  onToggle,
}: ToolProps) {
  const [totalProxies, setTotalProxies] = useState("");
  const [totalTasks, setTotalTasks] = useState("");
  const [baseDelay, setBaseDelay] = useState("");
  const [proxyDelay, setProxyDelay] = useState<number | null>(null);

  const calculateProxyDelay = () => {
    const proxies = Number.parseInt(totalProxies);
    const tasks = Number.parseInt(totalTasks);
    const delay = Number.parseInt(baseDelay);

    if (!proxies || !tasks || !delay) {
      toast.error("Please fill in all fields with valid numbers");
      return;
    }

    if (tasks > proxies) {
      toast("More tasks than proxies may cause issues", {
        icon: "⚠️",
        style: {
          background: "#FEF3C7",
          color: "#92400E",
        },
      });
    }

    setProxyDelay((proxies / tasks) * delay);
    toast.success("Proxy delay calculated successfully!");
  };
  return (
    <ToolCard
      title="Proxy Delay Calculator"
      description="Calculate optimal delay between bot requests"
      icon={
        <div className="text-purple-400">
          <Timer size={18} strokeWidth={1.75} />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="totalProxies" className="label">
            Total Proxies
          </label>
          <input
            id="totalProxies"
            type="number"
            value={totalProxies}
            onChange={(e) => setTotalProxies(e.target.value)}
            placeholder="Enter total proxies"
            className="input"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="totalTasks" className="label">
            Total Tasks
          </label>
          <input
            id="totalTasks"
            type="number"
            value={totalTasks}
            onChange={(e) => setTotalTasks(e.target.value)}
            placeholder="Enter total tasks"
            className="input"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="baseDelay" className="label">
            Base Delay (ms)
          </label>
          <input
            id="baseDelay"
            type="number"
            value={baseDelay}
            onChange={(e) => setBaseDelay(e.target.value)}
            placeholder="Enter base delay in milliseconds"
            className="input"
          />
        </div>
        <button onClick={calculateProxyDelay} className="btn-primary">
          Calculate Delay
        </button>
        {proxyDelay !== null && (
          <div className="mt-4 rounded-lg border border-line/[0.08] bg-white/[0.03] p-4">
            <h4 className="font-semibold">Calculated Delay:</h4>
            <p className="text-2xl font-bold text-purple-300">
              {proxyDelay.toFixed(2)} ms
            </p>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
