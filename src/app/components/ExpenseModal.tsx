import { useState, type FormEvent } from "react";
import { v4 as uuidv4 } from "uuid";
import Modal from "./Modal";
import { EXPENSE_CATEGORIES } from "@/app/constants";
import type { Expense } from "@/app/types";
import { formatDate, normalizeDate, toInputDate } from "@/app/utils/dateUtils";

/** Add-expense form, or edit form when `expense` is given. */
export default function ExpenseModal({
  expense,
  onClose,
  onSubmit,
}: {
  expense?: Expense;
  onClose: () => void;
  onSubmit: (expense: Expense) => Promise<void>;
}) {
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [category, setCategory] = useState<string>(
    expense?.category ?? EXPENSE_CATEGORIES[0],
  );
  const [date, setDate] = useState(
    toInputDate(expense?.date ?? formatDate(new Date())),
  );
  const [note, setNote] = useState(expense?.note ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    await onSubmit({
      id: expense?.id ?? uuidv4(),
      amount: Number(amount),
      category,
      date: normalizeDate(date),
      note: note.trim() || null,
    });
    setSaving(false);
  };

  return (
    <Modal onClose={onClose}>
      <form className="space-y-4 p-6" onSubmit={handleSubmit}>
        <h3 className="pr-8 text-lg font-bold text-fg">
          {expense ? "Edit expense" : "Add expense"}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="expense-amount" className="label">
              Amount
            </label>
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              required
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="expense-date" className="label">
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="input"
            />
          </div>
        </div>
        <div>
          <label htmlFor="expense-category" className="label">
            Category
          </label>
          <select
            id="expense-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="expense-note" className="label">
            Note (optional)
          </label>
          <input
            id="expense-note"
            type="text"
            maxLength={100}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="input"
          />
        </div>
        <p className="text-xs text-fg-subtle">
          Don&apos;t add item costs, platform fees or an item&apos;s shipping
          here. Those come from your inventory.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Saving..." : expense ? "Save changes" : "Add expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
