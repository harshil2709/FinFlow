import { CalendarClock, Pencil, Plus, Repeat, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import StatCard from '@/components/common/StatCard';
import { daysUntil, formatDate, formatMoney } from '@/lib/format';
import { PAGE_META } from '@/components/layout/navigation';

export default function Subscriptions({ currencySymbol, subscriptions, onAdd, onEdit, onDelete, onToggle }) {
  const active = subscriptions.filter((s) => s.status === 'active');
  const monthlyTotal = active.reduce((acc, s) => acc + (s.billingCycle === 'yearly' ? s.amount / 12 : s.amount), 0);
  const timeline = [...active].sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate));

  return (
    <>
      <PageHeader {...PAGE_META.subscriptions}>
        <Button onClick={onAdd}><Plus /> Add Subscription</Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <StatCard
            label="Monthly Auto-Debits"
            icon={Repeat}
            value={formatMoney(currencySymbol, monthlyTotal, { maximumFractionDigits: 0 })}
            hint="Active subscriptions per month. Yearly bills are divided by 12."
          />

          <Card className="gap-4">
            <CardHeader><CardTitle>Auto-Debit Timeline</CardTitle></CardHeader>
            <CardContent className="max-h-80 space-y-2 overflow-y-auto">
              {timeline.length === 0 ? (
                <p className="text-sm text-muted-foreground">No active auto-debits scheduled.</p>
              ) : (
                timeline.map((s) => {
                  const daysLeft = daysUntil(s.nextDueDate);
                  const urgency = daysLeft <= 3 ? 'text-destructive' : daysLeft <= 7 ? 'text-warning' : 'text-muted-foreground';
                  return (
                    <div key={s._id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{s.title}</p>
                        <p className="text-xs text-muted-foreground">Due {formatDate(s.nextDueDate, { month: 'short', day: 'numeric' })}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium tabular-nums">{formatMoney(currencySymbol, s.amount)}</p>
                        <p className={`text-xs font-medium ${urgency}`}>{daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due Today' : `${daysLeft} days left`}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle>Subscriptions & Recurring Bills</CardTitle></CardHeader>
          <CardContent>
            {subscriptions.length === 0 ? (
              <EmptyState icon={CalendarClock} title="No recurring subscriptions found" description="Add one, or use “Load Demo Data”, to start tracking." />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subscription</TableHead>
                    <TableHead className="text-right">Cost</TableHead>
                    <TableHead className="hidden sm:table-cell">Cycle</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscriptions.map((s) => (
                    <TableRow key={s._id} className={s.status === 'paused' ? 'opacity-60' : ''}>
                      <TableCell className="whitespace-normal">
                        <p className="font-medium">{s.title}</p>
                        <p className="text-xs text-muted-foreground">{s.category}</p>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{formatMoney(currencySymbol, s.amount)}</TableCell>
                      <TableCell className="hidden capitalize sm:table-cell">{s.billingCycle}</TableCell>
                      <TableCell>
                        <Badge asChild variant="outline" className={`cursor-pointer capitalize hover:bg-accent ${s.status === 'active' ? 'text-success' : 'text-muted-foreground'}`}>
                          <button type="button" onClick={() => onToggle(s)} title="Click to toggle status">{s.status}</button>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${s.title}`} onClick={() => onEdit(s)}><Pencil /></Button>
                        <Button variant="ghost" size="icon-sm" className="hover:text-destructive" aria-label={`Delete ${s.title}`} onClick={() => onDelete(s._id)}><Trash2 /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
