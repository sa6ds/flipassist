import { useState } from "react";
import { toast } from "react-hot-toast";

/** Copies text and briefly flips the button label to "Copied!". */
export function useCopyToClipboard(defaultLabel = "Copy All") {
  const [label, setLabel] = useState(defaultLabel);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied!");
      toast.success("Copied to clipboard!");
      setTimeout(() => setLabel(defaultLabel), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  return { copy, label };
}
