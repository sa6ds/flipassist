import Modal from "./Modal";

interface WelcomeProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WelcomeProModal({
  isOpen,
  onClose,
}: WelcomeProModalProps) {
  if (!isOpen) return null;

  return (
    <Modal onClose={onClose}>
      <div className="p-6">
        <div className="mb-4">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-purple-500/15 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-purple-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
          <h3 className="mb-2 text-center text-xl font-bold text-fg">
            Welcome to Pro! 🎉
          </h3>
          <div className="space-y-3 text-sm text-fg-muted">
            <p className="text-center">
              Thank you for upgrading to Pro! You now have access to:
            </p>
            <ul className="mx-auto w-fit list-disc space-y-1 pl-5">
              <li>Unlimited inventory items</li>
              <li>CSV import/export</li>
              <li>Yearly profit report export</li>
              <li>Priority support</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-center">
          <button onClick={onClose} className="btn-primary px-6">
            Get Started
          </button>
        </div>
      </div>
    </Modal>
  );
}
