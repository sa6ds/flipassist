import Link from "next/link";
import Modal from "@/app/components/Modal";
import { DOWNGRADE_GRACE_DAYS, FREE_ITEM_LIMIT } from "@/app/constants";

interface DowngradeWarningModalProps {
  totalItems: number;
  onClose: () => void;
}

export default function DowngradeWarningModal({
  totalItems,
  onClose,
}: DowngradeWarningModalProps) {
  return (
    <Modal onClose={onClose}>
      <div className="p-6 pr-12">
        <h3 className="text-lg font-bold text-fg">
          Action required: inventory limit exceeded
        </h3>
        <div className="mt-3 space-y-3 text-sm text-fg-muted text-wrap">
          <p>
            Your account is now on the free plan, which allows {FREE_ITEM_LIMIT}{" "}
            items. You currently have {totalItems}.
          </p>
          <p className="rounded-lg bg-red-500/10 px-3 py-2 font-semibold text-red-300">
            In {DOWNGRADE_GRACE_DAYS} days, your inventory will be reduced to
            your {FREE_ITEM_LIMIT} oldest items unless you take action.
          </p>
          <p>To keep everything, either:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Remove items until you have {FREE_ITEM_LIMIT} or fewer, or</li>
            <li>Resubscribe to Pro</li>
          </ul>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 rounded-b-xl border-t border-line/[0.06] bg-white/[0.03] px-6 py-4 sm:flex-row sm:justify-end">
        <button onClick={onClose} className="btn-secondary">
          I&apos;ll do it later
        </button>
        <Link href="/upgrade" className="btn-primary">
          Upgrade to Pro
        </Link>
      </div>
    </Modal>
  );
}
