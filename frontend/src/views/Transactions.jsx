import { Download, Pencil, Plus, Search, SearchX, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import SimpleSelect from '@/components/common/SimpleSelect';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/constants';
import { formatDate, formatMoney } from '@/lib/format';
import { PAGE_META } from '@/components/layout/navigation';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'income', label: 'Income Only' },
  { value: 'expense', label: 'Expense Only' },
];
const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  ...[...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])].map((c) => ({ value: c, label: c })),
];

export default function Transactions({
  currencySymbol, transactions, totalCount, searchQuery, setSearchQuery, filterType, setFilterType,
  filterCategory, setFilterCategory, startDate, setStartDate, endDate, setEndDate,
  onExport, onAdd, onEdit, onDelete,
}) {
  const hasFilters = searchQuery || filterType !== 'all' || filterCategory !== 'all' || startDate || endDate;
  const clearFilters = () => {
    setSearchQuery('');
    setFilterType('all');
    setFilterCategory('all');
    setStartDate('');
    setEndDate('');
  };

  return (
    <>
      <PageHeader {...PAGE_META.transactions}>
        <Button variant="outline" onClick={onExport} title="Export current view to CSV"><Download /> Export</Button>
        <Button onClick={onAdd}><Plus /> New Transaction</Button>
      </PageHeader>

      <Card className="gap-4">
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_150px_170px_auto]">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input aria-label="Search transactions" placeholder="Search title or description..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <SimpleSelect aria-label="Filter by type" value={filterType} onChange={setFilterType} options={TYPE_OPTIONS} />
          <SimpleSelect aria-label="Filter by category" value={filterCategory} onChange={setFilterCategory} options={CATEGORY_OPTIONS} />
          <div className="flex items-center gap-2">
            <Input type="date" aria-label="From date" className="min-w-0 px-2 sm:px-3" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <span className="text-sm text-muted-foreground">to</span>
            <Input type="date" aria-label="To date" className="min-w-0 px-2 sm:px-3" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </CardContent>

        <CardContent>
          <div className="mb-2 flex min-h-8 items-center justify-between text-sm text-muted-foreground">
            <span>Showing {transactions.length} of {totalCount}</span>
            {hasFilters && <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>}
          </div>

          {transactions.length === 0 ? (
            <EmptyState icon={SearchX} title="No matching transactions found" description="Try relaxing your search terms or filter constraints." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead>Transaction</TableHead>
                  <TableHead className="hidden sm:table-cell">Category</TableHead>
                  <TableHead className="hidden lg:table-cell">Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-24 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((t) => (
                  <TableRow key={t._id}>
                    <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(t.date)}</TableCell>
                    <TableCell className="max-w-72 whitespace-normal">
                      <p className="font-medium">{t.title}</p>
                      {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
                      <p className="text-xs text-muted-foreground md:hidden">{formatDate(t.date)}</p>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="outline">{t.category}</Badge></TableCell>
                    <TableCell className="hidden capitalize text-muted-foreground lg:table-cell">{t.type}</TableCell>
                    <TableCell className={`text-right font-medium tabular-nums ${t.type === 'income' ? 'text-success' : ''}`}>
                      {t.type === 'income' ? '+' : '-'}{formatMoney(currencySymbol, t.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${t.title}`} onClick={() => onEdit(t)}><Pencil /></Button>
                      <Button variant="ghost" size="icon-sm" className="hover:text-destructive" aria-label={`Delete ${t.title}`} onClick={() => onDelete(t._id)}><Trash2 /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
