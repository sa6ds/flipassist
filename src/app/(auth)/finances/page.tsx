"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import ExpenseModal from "@/app/components/ExpenseModal";
import Header from "@/app/components/Header";
import ConfirmDeleteModal from "@/app/components/inventoryComponents/ConfirmDeleteModal";
import { useExpenses } from "@/app/hooks/useExpenses";
import { useUserData } from "@/app/hooks/useUserData";
import type { Expense, Product } from "@/app/types";
import { downloadFile } from "@/app/utils/csv";
import { dateValue } from "@/app/utils/dateUtils";
import { formatCurrency } from "@/app/utils/format";
import { buildReport, reportToCSV, reportYears } from "@/app/utils/taxReport";

const NO_PRODUCTS: Product[] = [];

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

function Line({
  label,
  amount,
  deduct = false,
}: {
  label: string;
  amount: number;
  deduct?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="font-semibold tabular-nums text-fg">
        {formatCurrency(deduct && amount !== 0 ? -amount : amount)}
      </dd>
    </div>
  );
}

export default function Finances() {
  const { userData, isPro } = useUserData();
  const products = userData?.products ?? NO_PRODUCTS;
  const { expenses, saveExpense, deleteExpense } = useExpenses();

  const [year, setYear] = useState(() => new Date().getFullYear());
  const [form, setForm] = useState<null | { expense?: Expense }>(null);
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);

  const years = useMemo(
    () => reportYears(products, expenses),
    [products, expenses],
  );
  const report = useMemo(
    () => buildReport(products, expenses, year),
    [products, expenses, year],
  );
  const sortedExpenses = [...report.expenses].sort(
    (a, b) => dateValue(b.date) - dateValue(a.date),
  );

  const warnings = [
    report.estimatedFeeCount > 0 &&
      `${plural(report.estimatedFeeCount, "item uses", "items use")} estimated platform fees. Enter the exact fees before filing.`,
    report.missingFeeCount > 0 &&
      `${plural(report.missingFeeCount, "sale has", "sales have")} no platform fee recorded.`,
    report.undatedCount > 0 &&
      `${plural(report.undatedCount, "sold item has", "sold items have")} no sale date and ${report.undatedCount === 1 ? "isn't" : "aren't"} counted in any year.`,
    report.unpricedCount > 0 &&
      `${plural(report.unpricedCount, "item is", "items are")} marked Sold without a sale price and ${report.unpricedCount === 1 ? "isn't" : "aren't"} counted.`,
  ].filter((w): w is string => Boolean(w));

  const handleSave = async (expense: Expense) => {
    try {
      await saveExpense(expense);
      toast.success("Expense saved!");
      setForm(null);
    } catch (error) {
      console.error("Error saving expense:", error);
      toast.error("Couldn't save the expense. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteExpense(pendingDelete.id);
      toast.success("Expense deleted!");
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast.error("Couldn't delete the expense. Please try again.");
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <>
      <Header
        pageTitle="Finances"
        description="Expenses and yearly profit and loss."
        actions={
          <>
            <select
              aria-label="Year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="input w-auto cursor-pointer pr-8"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {isPro ? (
              <button
                onClick={() =>
                  downloadFile(
                    reportToCSV(report),
                    `flipassist_profit_and_loss_${year}.csv`,
                  )
                }
                className="btn-secondary"
              >
                <Download size={15} />
                Export report
              </button>
            ) : (
              <Link href="/upgrade" className="btn-secondary">
                <Download size={15} />
                Export with Pro
              </Link>
            )}
            <button onClick={() => setForm({})} className="btn-primary">
              <Plus size={15} />
              Add expense
            </button>
          </>
        }
      />

      <div className="mx-5 sm:mx-8 my-6 grid items-start gap-6 xl:grid-cols-5">
        <div className="card p-6 xl:col-span-2">
          <h2 className="mb-4 font-semibold text-fg">{year} profit and loss</h2>
          <dl className="space-y-3 text-sm">
            <Line
              label={`Gross sales (${plural(report.sold.length, "item", "items")})`}
              amount={report.revenue}
            />
            <Line
              label="Cost of items sold"
              amount={report.costOfGoods}
              deduct
            />
            <Line label="Platform fees" amount={report.fees} deduct />
            <Line label="Shipping" amount={report.shipping} deduct />
            {report.expensesByCategory.map((e) => (
              <Line
                key={e.category}
                label={e.category}
                amount={e.amount}
                deduct
              />
            ))}
            <div className="flex items-baseline justify-between border-t border-line/[0.06] pt-3">
              <dt className="font-semibold text-fg">Net profit</dt>
              <dd
                className={`text-2xl font-bold tabular-nums ${
                  report.netProfit < 0 ? "text-red-400" : "text-emerald-400"
                }`}
              >
                {formatCurrency(report.netProfit)}
              </dd>
            </div>
          </dl>
          {warnings.length > 0 && (
            <ul className="mt-5 space-y-1.5 rounded-lg bg-amber-500/10 px-3 py-2.5 text-xs text-amber-300 text-wrap">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-xs text-fg-subtle text-wrap">
            A summary of what you entered, not tax advice. Check it with a tax
            professional before filing.
          </p>
        </div>

        <div className="card min-w-0 xl:col-span-3">
          <h2 className="px-6 pb-4 pt-6 font-semibold text-fg">
            {year} expenses
          </h2>
          {sortedExpenses.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-fg-muted text-wrap">
              No expenses for {year}. Add things like boxes, subscriptions or
              travel to see your true profit.
            </p>
          ) : (
            <ul className="divide-y divide-line/[0.06] border-t border-line/[0.06]">
              {sortedExpenses.map((expense) => (
                <li
                  key={expense.id}
                  className="flex items-center gap-3 px-6 py-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-fg">
                      {expense.note || expense.category}
                    </p>
                    <p className="truncate text-xs text-fg-muted">
                      {expense.date}
                      {expense.note ? ` · ${expense.category}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-fg">
                    {formatCurrency(expense.amount)}
                  </span>
                  <div className="flex gap-1">
                    <button
                      className="btn-ghost btn-sm"
                      onClick={() => setForm({ expense })}
                      aria-label={`Edit ${expense.note || expense.category}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      className="btn-ghost btn-sm hover:bg-red-500/10"
                      onClick={() => setPendingDelete(expense)}
                      aria-label={`Delete ${expense.note || expense.category}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {form && (
        <ExpenseModal
          expense={form.expense}
          onClose={() => setForm(null)}
          onSubmit={handleSave}
        />
      )}
      {pendingDelete && (
        <ConfirmDeleteModal
          names={[pendingDelete.note || pendingDelete.category]}
          onCancel={() => setPendingDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
