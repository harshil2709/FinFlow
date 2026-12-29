import { PiggyBank, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import { daysUntil, formatMoney } from '@/lib/format';
import { PAGE_META } from '@/components/layout/navigation';

export default function Goals({ currencySymbol, goals, onNew, onCreateFirst, onDeposit, onDelete }) {
  return (
    <>
      <PageHeader {...PAGE_META.goals}>
        <Button onClick={onNew}><Plus /> New Savings Goal</Button>
      </PageHeader>

      {!goals || goals.length === 0 ? (
        <Card className="py-6">
          <EmptyState icon={PiggyBank} title="No active savings goals found" description="Create a target (e.g. Emergency Fund, Laptop, Travel) to track your savings milestones.">
            <Button onClick={onCreateFirst}><Plus /> Create Goal Now</Button>
          </EmptyState>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {goals.map((g, index) => {
            if (!g) return null;
            const current = Number(g.currentAmount) || 0;
            const target = Number(g.targetAmount) || 1;
            const pct = Math.min(Math.round((current / target) * 100), 100);
            const daysLeft = daysUntil(g.targetDate || new Date());

            return (
              <Card key={g._id || index} className="gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Badge variant="secondary">{g.category || 'Savings'}</Badge>
                    <h2 className="mt-2 truncate font-semibold">{g.title || 'Savings Goal'}</h2>
                  </div>
                  <Button variant="ghost" size="icon-sm" className="hover:text-destructive" aria-label={`Delete ${g.title}`} onClick={() => onDelete(g._id, g.title)}><Trash2 /></Button>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-semibold tabular-nums">{formatMoney(currencySymbol, current)}</span>
                  <span className="text-sm text-muted-foreground">of {formatMoney(currencySymbol, target)}</span>
                </div>

                <div className="space-y-2">
                  <Progress value={pct} className={pct >= 100 ? '[&>div]:bg-success' : ''} aria-label={`${g.title} progress`} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{pct}% completed</span>
                    <span>{daysLeft > 0 ? `${daysLeft} days left` : 'Target date reached'}</span>
                  </div>
                </div>

                <Button variant="outline" onClick={() => onDeposit(g)}><PlusCircle /> Deposit Funds</Button>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
