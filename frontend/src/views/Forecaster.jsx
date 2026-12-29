import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PageHeader from '@/components/common/PageHeader';
import { formatMoney } from '@/lib/format';
import { PAGE_META } from '@/components/layout/navigation';

const HORIZONS = [1, 3, 5, 10];

function Parameter({ label, display, value, onChange, min, max, step, marks }) {
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        <strong className="text-base font-semibold tabular-nums text-primary">{display}</strong>
      </div>
      <Slider aria-label={label} value={[Number(value)]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step} />
      <div className="flex justify-between text-xs text-muted-foreground">
        {marks.map((m) => <span key={m}>{m}</span>)}
      </div>
    </div>
  );
}

export default function Forecaster({
  currencySymbol, forecast, monthlyExtra, setMonthlyExtra, returnRate, setReturnRate, cutPercent, setCutPercent,
}) {
  const money = (v) => formatMoney(currencySymbol, v);
  const applyPreset = (extra, rate, cut) => {
    setMonthlyExtra(extra);
    setReturnRate(rate);
    setCutPercent(cut);
  };

  return (
    <>
      <PageHeader {...PAGE_META.forecaster}>
        <Button variant="outline" size="sm" onClick={() => applyPreset(5000, 8, 10)}>8% SIP Default</Button>
        <Button variant="outline" size="sm" onClick={() => applyPreset(10000, 12, 15)}>12% Equity Growth</Button>
      </PageHeader>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Simulation Parameters</CardTitle>
            <CardDescription>Projections update as you drag.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-8 xl:grid-cols-3">
            <Parameter
              label="Extra Monthly Investment" display={money(Number(monthlyExtra))}
              value={monthlyExtra} onChange={setMonthlyExtra} min={0} max={100000} step={1000}
              marks={[`${currencySymbol}0`, `${currencySymbol}50,000`, `${currencySymbol}1,00,000`]}
            />
            <Parameter
              label="Annual Return Rate" display={`${returnRate}% p.a.`}
              value={returnRate} onChange={setReturnRate} min={1} max={20} step={0.5}
              marks={['1% (Savings)', '8% (Index)', '20% (Aggressive)']}
            />
            <Parameter
              label={`Expense Cut (${cutPercent}%)`} display={`+${money(Math.round(forecast.cutSavings))}/mo`}
              value={cutPercent} onChange={setCutPercent} min={0} max={30} step={1}
              marks={['0%', '15%', '30%']}
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {HORIZONS.map((y) => (
            <Card key={y} className="gap-1 p-5">
              <p className="text-sm font-medium text-muted-foreground">{y}-Year Horizon</p>
              <p className="truncate text-2xl font-semibold tabular-nums">{money(forecast[`fv${y}`])}</p>
              <p className="text-xs text-muted-foreground">Principal {money(forecast[`totalInvested${y}`])}</p>
              <p className="text-xs font-medium text-success">Interest +{money(forecast[`interestGained${y}`])}</p>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader><CardTitle>Compounding Schedule</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timeline</TableHead>
                  <TableHead className="text-right">Monthly Contribution</TableHead>
                  <TableHead className="text-right">Total Deposited</TableHead>
                  <TableHead className="text-right">Compound Interest</TableHead>
                  <TableHead className="text-right">Projected Net Worth</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {HORIZONS.map((y) => (
                  <TableRow key={y}>
                    <TableCell className="font-medium">Year {y} ({y * 12} months)</TableCell>
                    <TableCell className="text-right">{money(Math.round(forecast.totalP))}/mo</TableCell>
                    <TableCell className="text-right text-muted-foreground">{money(forecast[`totalInvested${y}`])}</TableCell>
                    <TableCell className="text-right text-success">+{money(forecast[`interestGained${y}`])}</TableCell>
                    <TableCell className="text-right font-semibold">{money(forecast[`fv${y}`])}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
