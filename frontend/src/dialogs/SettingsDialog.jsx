import { Download, FileSpreadsheet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';
import SimpleSelect from '@/components/common/SimpleSelect';

const CURRENCIES = [
  { value: '₹', label: '₹ INR - Indian Rupee' },
  { value: '$', label: '$ USD - US Dollar' },
  { value: '€', label: '€ EUR - Euro' },
  { value: '£', label: '£ GBP - British Pound' },
];

export default function SettingsDialog({
  open, onClose, onSave, currencySymbol, setCurrencySymbol, dbConnected, onExportJSON, onExportCSV,
  budgetAlerts, setBudgetAlerts, subAlerts, setSubAlerts,
}) {
  return (
    <FormDialog open={open} onClose={onClose} title="Account Settings" description="Currency, backups and alert preferences.">
      <form onSubmit={(e) => { e.preventDefault(); onSave(); }} className="space-y-5">
        <Field label="Primary Currency Display" htmlFor="settings-currency">
          <SimpleSelect id="settings-currency" value={currencySymbol} onChange={setCurrencySymbol} options={CURRENCIES} />
        </Field>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <Label asChild><p>Data & Cloud Backups</p></Label>
            <Badge variant="outline" className={dbConnected ? 'text-success' : 'text-warning'}>
              {dbConnected ? 'MongoDB Cloud' : 'Local Fallback'}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" onClick={onExportJSON}><Download /> JSON Backup</Button>
            <Button type="button" variant="outline" onClick={onExportCSV}><FileSpreadsheet /> CSV Statement</Button>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <p className="text-sm font-medium">Alerts & Preferences</p>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="alert-budget" className="font-normal">Show over-budget compliance warnings</Label>
            <Switch id="alert-budget" checked={budgetAlerts} onCheckedChange={setBudgetAlerts} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="alert-sub" className="font-normal">Show subscription auto-debit due notifications</Label>
            <Switch id="alert-sub" checked={subAlerts} onCheckedChange={setSubAlerts} />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Settings</Button>
        </DialogFooter>
      </form>
    </FormDialog>
  );
}
