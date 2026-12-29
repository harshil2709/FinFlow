import { BellRing, TriangleAlert } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { daysUntil, formatMoney } from '@/lib/format';

// Honours the two alert switches in Account Settings
export default function Reminders({ currencySymbol, budgets, categoryExpenses, subscriptions, showBudgets, showSubscriptions }) {
  const over = showBudgets ? budgets.filter((b) => (categoryExpenses[b.category] || 0) > b.limit) : [];
  const due = showSubscriptions
    ? subscriptions.filter((s) => s.status === 'active' && daysUntil(s.nextDueDate) <= 3)
    : [];

  return (
    <>
      {over.length > 0 && (
        <Alert className="text-destructive">
          <TriangleAlert />
          <AlertTitle>Over budget this month</AlertTitle>
          <AlertDescription>
            {over.map((b) => `${b.category} by ${formatMoney(currencySymbol, categoryExpenses[b.category] - b.limit)}`).join(', ')}
          </AlertDescription>
        </Alert>
      )}
      {due.length > 0 && (
        <Alert className="text-warning">
          <BellRing />
          <AlertTitle>Payments due</AlertTitle>
          <AlertDescription>
            {due.map((s) => {
              const days = daysUntil(s.nextDueDate);
              const when = days < 0 ? 'overdue' : days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`;
              return `${s.title} ${when}`;
            }).join(', ')}
          </AlertDescription>
        </Alert>
      )}
    </>
  );
}
