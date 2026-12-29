import { Progress } from '@/components/ui/progress';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';

export default function BudgetProgress({ budget, spent, currencySymbol }) {
  const percentage = Math.min((spent / budget.limit) * 100, 100);
  const tone = percentage >= 100 ? '[&>div]:bg-destructive' : percentage >= 85 ? '[&>div]:bg-warning' : '[&>div]:bg-primary';

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span className="font-medium">{budget.category}</span>
        <span className="tabular-nums text-muted-foreground">
          {formatMoney(currencySymbol, spent)} / {formatMoney(currencySymbol, budget.limit)}
        </span>
      </div>
      <Progress value={percentage} className={cn('h-1.5', tone)} aria-label={`${budget.category} budget used`} />
    </div>
  );
}
