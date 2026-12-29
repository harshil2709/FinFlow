import { Award, Camera, Loader2, MessageSquare, Plus, Receipt, Sparkles, TrendingDown, TrendingUp, Wallet, Zap, LineChart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatCard from '@/components/common/StatCard';
import EmptyState from '@/components/common/EmptyState';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import BudgetProgress from '@/components/BudgetProgress';
import { TrendChart } from '@/components/charts';
import { formatDate, formatMoney } from '@/lib/format';

export default function Dashboard({
  currencySymbol, stats, transactions, budgets, categoryExpenses, categoryChartData, timelineChartData, insights,
  aiPrompt, setAiPrompt, aiParsing, onAiParse,
  fileInputRef, isScanningReceipt, onReceiptUpload,
  onOpenChat, onAddTransaction, onSetLimit,
}) {
  return (
    <div className="space-y-4">
      <Card className="border-primary/30 p-4">
        <form onSubmit={onAiParse} className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex shrink-0 items-center gap-2 text-sm font-medium">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            AI Quick-Log
          </div>
          <Input
            aria-label="Describe a transaction"
            placeholder="e.g. Spent 450 on Uber today  or  Received 50000 salary"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            className="md:flex-1"
          />
          <input type="file" ref={fileInputRef} accept="image/*,application/pdf" className="hidden" onChange={onReceiptUpload} />
          <div className="flex gap-2">
            <Button type="submit" disabled={aiParsing} className="flex-1">
              {aiParsing ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {aiParsing ? 'AI Parsing...' : 'Auto-Log Expense'}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={isScanningReceipt}
              onClick={() => fileInputRef.current?.click()}
              title="Scan Receipt with Gemini Vision"
            >
              {isScanningReceipt ? <Loader2 className="animate-spin" /> : <Camera />}
              {isScanningReceipt ? 'Scanning...' : 'Scan Receipt'}
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Net Balance" value={formatMoney(currencySymbol, stats.balance)} icon={Wallet} />
        <StatCard label="Total Income" value={formatMoney(currencySymbol, stats.income)} icon={TrendingUp} tone="success" />
        <StatCard label="Total Expenses" value={formatMoney(currencySymbol, stats.expenses)} icon={TrendingDown} tone="danger" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Income vs Expense Trend</CardTitle>
            <CardDescription>Daily totals for your last 8 active days</CardDescription>
            <CardAction className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#059669]" />Income</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#e11d48]" />Expenses</span>
            </CardAction>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <div className="relative h-60"><TrendChart data={timelineChartData} /></div>
            ) : (
              <EmptyState icon={LineChart} title="Add transactions to populate trend charts" className="h-60" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Health</CardTitle>
            <CardDescription>FinFlow AI Advisor</CardDescription>
            <CardAction>
              <Badge variant="secondary">{insights.status}</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <div className="flex items-baseline gap-1.5">
              <Award className="size-5 self-center text-primary" aria-hidden="true" />
              <span className="text-3xl font-semibold tabular-nums">{insights.score}</span>
              <span className="text-sm text-muted-foreground">/ 100 Health Score</span>
            </div>
            <ul className="space-y-2.5 text-sm">
              {insights.tips.map((tip, i) => (
                <li key={i} className="flex gap-2">
                  <Zap className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-muted-foreground">{tip}</span>
                </li>
              ))}
            </ul>
            <Button variant="outline" className="mt-auto" onClick={onOpenChat}>
              <MessageSquare /> Chat with AI Coach
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your 25 most recent entries</CardDescription>
            <CardAction>
              <Button variant="outline" size="sm" onClick={onAddTransaction}><Plus /> Add New</Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <EmptyState icon={Receipt} title="No transactions yet" description="Get started by adding some income or expenses." />
            ) : (
              <div className="max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction</TableHead>
                      <TableHead className="hidden sm:table-cell">Category</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.slice(0, 25).map((t) => (
                      <TableRow key={t._id}>
                        <TableCell className="whitespace-normal">
                          <p className="font-medium">{t.title}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(t.date)}</p>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell"><Badge variant="outline">{t.category}</Badge></TableCell>
                        <TableCell className={`text-right font-medium tabular-nums ${t.type === 'income' ? 'text-success' : ''}`}>
                          {t.type === 'income' ? '+' : '-'}{formatMoney(currencySymbol, t.amount)}
                          <span className="sr-only"> {t.type}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
              <CardDescription>Where your money goes</CardDescription>
            </CardHeader>
            <CardContent>
              <CategoryBreakdown data={categoryChartData} currencySymbol={currencySymbol} emptyText="No expense data breakdown" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Budget Compliance</CardTitle>
              <CardDescription>This month</CardDescription>
              <CardAction>
                <Button variant="outline" size="sm" onClick={onSetLimit}>Set Limit</Button>
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
              {budgets.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">No budget limits configured.</p>
              ) : (
                budgets.map((b) => (
                  <BudgetProgress key={b._id} budget={b} spent={categoryExpenses[b.category] || 0} currencySymbol={currencySymbol} />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
