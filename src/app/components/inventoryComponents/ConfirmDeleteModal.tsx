import Modal from "@/app/components/Modal";

/** Asks before deleting one or more products. */
export default function ConfirmDeleteModal({
  names,
  onCancel,
  onConfirm,
}: {
  names: string[];
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal onClose={onCancel}>
      <div className="p-6 pr-12">
        {names.length === 1 ? (
          <h3 className="text-lg font-bold text-fg">
            Are you sure you want to delete {names[0]}?
          </h3>
        ) : (
          <>
            <h3 className="text-lg font-bold text-fg">
              Are you sure you want to delete the following items?
            </h3>
            <ul className="mt-3 max-h-[40vh] list-inside list-disc overflow-y-auto text-sm text-fg">
              {names.map((name, i) => (
                <li key={i}>{name}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="rounded-b-xl border-t border-line/[0.06] bg-white/[0.03] px-6 py-4">
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
