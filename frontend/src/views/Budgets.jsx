import { Trash2, WalletCards } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import Field from '@/components/common/Field';
import SimpleSelect from '@/components/common/SimpleSelect';
import SubmitForm from '@/components/common/SubmitForm';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { formatMoney } from '@/lib/format';
import { PAGE_META } from '@/components/layout/navigation';

export default function Budgets({
  currencySymbol, budgets, categoryExpenses, budgetCategory, setBudgetCategory, budgetLimit, setBudgetLimit, onSubmit, onDelete,
}) {
  return (
    <>
      <PageHeader {...PAGE_META.budgets} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Define Budget Limit</CardTitle>
            <CardDescription>Saving a category again updates its limit.</CardDescription>
          </CardHeader>
          <CardContent>
            <SubmitForm onSubmit={onSubmit} className="space-y-4">
              {(busy) => (
                <>
                  <Field label="Expense Category" htmlFor="budget-category">
                    <SimpleSelect id="budget-category" value={budgetCategory} onChange={setBudgetCategory} options={EXPENSE_CATEGORIES} />
                  </Field>
                  <Field label={`Monthly Limit (${currencySymbol})`} htmlFor="budget-limit">
                    <Input id="budget-limit" type="number" placeholder="e.g. 5000" required value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} />
                  </Field>
                  <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Saving...' : 'Save Budget Limit'}</Button>
                </>
              )}
            </SubmitForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Budgets</CardTitle>
            <CardDescription>Compared with what you have spent this month.</CardDescription>
          </CardHeader>
          <CardContent>
            {budgets.length === 0 ? (
              <EmptyState icon={WalletCards} title="No budgets created" description="Set a budget limit to start tracking your spending." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Limit</TableHead>
                    <TableHead className="text-right">Spent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budgets.map((b) => {
                    const spent = categoryExpenses[b.category] || 0;
                    const percentage = Math.min((spent / b.limit) * 100, 100);
                    const status = spent > b.limit
                      ? { text: 'Exceeded', className: 'text-destructive' }
                      : spent >= b.limit * 0.85
                        ? { text: 'Approaching', className: 'text-warning' }
                        : { text: 'On Track', className: 'text-success' };

                    return (
                      <TableRow key={b._id}>
                        <TableCell className="font-medium">{b.category}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatMoney(currencySymbol, b.limit)}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatMoney(currencySymbol, spent)}</TableCell>
                        <TableCell><Badge variant="outline" className={status.className}>{status.text} ({Math.round(percentage)}%)</Badge></TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon-sm" className="hover:text-destructive" aria-label={`Remove ${b.category} budget`} onClick={() => onDelete(b._id, b.category)}><Trash2 /></Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
