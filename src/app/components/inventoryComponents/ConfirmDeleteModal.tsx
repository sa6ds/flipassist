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
    <Modal onClose={onCancel} className="max-h-[80vh] flex flex-col">
      <div className="px-6 py-6 overflow-y-auto">
        {names.length === 1 ? (
          <h3 className="mb-4 text-xl text-gray-900">
            Are you sure you want to delete {names[0]}?
          </h3>
        ) : (
          <>
            <h3 className="mb-4 text-xl text-gray-900">
              Are you sure you want to delete the following items?
            </h3>
            <ul className="mb-4 list-disc list-inside text-gray-900 max-h-[40vh] overflow-y-auto">
              {names.map((name, i) => (
                <li key={i}>{name}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="px-6 py-4 border-t bg-gray-50 rounded-b-lg">
        <div className="flex justify-end gap-4">
          <button
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </Modal>
  );
}
