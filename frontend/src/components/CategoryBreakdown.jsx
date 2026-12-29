import { PieChart } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import { CategoryChart } from '@/components/charts';
import { formatMoney } from '@/lib/format';

export default function CategoryBreakdown({ data, currencySymbol, emptyText }) {
  if (data.labels.length === 0) {
    return <EmptyState icon={PieChart} title={emptyText} className="h-60" />;
  }

  const { data: values, backgroundColor } = data.datasets[0];
  const total = values.reduce((sum, v) => sum + v, 0);

  return (
    <div className="@container"><div className="flex flex-col items-center gap-5 @md:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <CategoryChart data={data} />
      </div>
      <ul className="w-full min-w-0 space-y-2 text-sm">
        {data.labels.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: backgroundColor[i % backgroundColor.length] }} />
            <span className="truncate">{label}</span>
            <span className="ml-auto tabular-nums text-muted-foreground">{formatMoney(currencySymbol, values[i])}</span>
            <span className="w-10 text-right tabular-nums text-muted-foreground">{Math.round((values[i] / total) * 100)}%</span>
          </li>
        ))}
      </ul></div>
    </div>
  );
}
