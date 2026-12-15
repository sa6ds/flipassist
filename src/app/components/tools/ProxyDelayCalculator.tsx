"use client";
import { useState } from "react";
import { toast } from "react-hot-toast";
import ToolCard, { type ToolProps } from "./ToolCard";
import ClockIcon from "@/app/assets/icons/tools/ClockIcon";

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
        <div className="text-purple-500">
          <ClockIcon />
        </div>
      }
      expanded={expanded}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="totalProxies"
            className="block text-sm font-medium text-gray-700"
          >
            Total Proxies
          </label>
          <input
            id="totalProxies"
            type="number"
            value={totalProxies}
            onChange={(e) => setTotalProxies(e.target.value)}
            placeholder="Enter total proxies"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="totalTasks"
            className="block text-sm font-medium text-gray-700"
          >
            Total Tasks
          </label>
          <input
            id="totalTasks"
            type="number"
            value={totalTasks}
            onChange={(e) => setTotalTasks(e.target.value)}
            placeholder="Enter total tasks"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="baseDelay"
            className="block text-sm font-medium text-gray-700"
          >
            Base Delay (ms)
          </label>
          <input
            id="baseDelay"
            type="number"
            value={baseDelay}
            onChange={(e) => setBaseDelay(e.target.value)}
            placeholder="Enter base delay in milliseconds"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        <button
          onClick={calculateProxyDelay}
          className="min-w-[144px] text-sm bg-green-500 hover:bg-green-600 text-white whitespace-normal h-auto min-h-[40px] transition-all duration-200 p-2 rounded-md"
        >
          Calculate Delay
        </button>
        {proxyDelay !== null && (
          <div className="mt-4 p-4 bg-gray-100 rounded-md">
            <h4 className="font-semibold">Calculated Delay:</h4>
            <p className="text-2xl font-bold text-green-600">
              {proxyDelay.toFixed(2)} ms
            </p>
          </div>
        )}
      </div>
    </ToolCard>
  );
}
