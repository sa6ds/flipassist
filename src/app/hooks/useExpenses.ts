import { doc, runTransaction } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Expense, UserDoc } from "@/app/types";
import { useUserData } from "./useUserData";

const EMPTY: Expense[] = [];

/** Live business expenses for the signed-in user, plus helpers to change them. */
export function useExpenses() {
  const { user, userData } = useUserData();
  const uid = user?.uid;

  const updateExpenses = async (update: (current: Expense[]) => Expense[]) => {
    if (!uid) throw new Error("Not signed in");
    const userRef = doc(db, "users", uid);
    await runTransaction(db, async (tx) => {
      const data = ((await tx.get(userRef)).data() ?? {}) as UserDoc;
      tx.update(userRef, { expenses: update(data.expenses ?? []) });
    });
  };

  return {
    expenses: userData?.expenses ?? EMPTY,
    /** Adds the expense, or replaces the one with the same id. */
    saveExpense: (expense: Expense) =>
      updateExpenses((current) =>
        current.some((e) => e.id === expense.id)
          ? current.map((e) => (e.id === expense.id ? expense : e))
          : [...current, expense],
      ),
    deleteExpense: (id: string) =>
      updateExpenses((current) => current.filter((e) => e.id !== id)),
  };
}
