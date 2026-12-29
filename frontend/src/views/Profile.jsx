import { Award, Pencil, Target, TrendingDown, TrendingUp, Wallet, Zap } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import { formatMoney } from '@/lib/format';
import { PAGE_META } from '@/components/layout/navigation';

export default function Profile({ currentUser, currencySymbol, stats, transactions, goals, insights, categoryChartData, onEditProfile }) {
  const name = currentUser ? currentUser.name : 'Guest User';
  const milestones = [
    { icon: Award, title: `Financial Health Score: ${insights.score}/100`, detail: `Status: ${insights.status}` },
    { icon: Target, title: `Savings Goals Tracked: ${goals.length}`, detail: 'Active targets' },
    { icon: Zap, title: `Total Transactions: ${transactions.length}`, detail: 'Records in your ledger' },
  ];

  return (
    <>
      <PageHeader {...PAGE_META.profile} />
      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">
                {name ? name.charAt(0).toUpperCase() : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold">{name}</h2>
                <Badge variant="secondary">{currentUser ? 'Signed in' : 'Guest'}</Badge>
              </div>
              <p className="truncate text-sm text-muted-foreground">{currentUser ? currentUser.email : 'user@finflow.app'}</p>
            </div>
            <Button variant="outline" onClick={onEditProfile}><Pencil /> Edit Profile</Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Income Flow" value={formatMoney(currencySymbol, stats.income)} icon={TrendingUp} tone="success" />
          <StatCard label="Total Expense Flow" value={formatMoney(currencySymbol, stats.expenses)} icon={TrendingDown} tone="danger" />
          <StatCard label="Net Capital Savings" value={formatMoney(currencySymbol, stats.balance)} icon={Wallet} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
            <CardContent>
              <CategoryBreakdown data={categoryChartData} currencySymbol={currencySymbol} emptyText="No expenses to break down yet" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Account Milestones & Metrics</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {milestones.map(({ icon: Icon, title, detail }) => (
                <div key={title} className="flex items-center gap-3 rounded-lg border p-3">
                  <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground">{detail}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
