import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';
import SimpleSelect from '@/components/common/SimpleSelect';
import SubmitForm from '@/components/common/SubmitForm';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

export default function BudgetDialog({ open, onClose, currencySymbol, category, setCategory, limit, setLimit, onSubmit }) {
  return (
    <FormDialog open={open} onClose={onClose} title="Define Limit" description="Set a monthly limit for a category." className="sm:max-w-md">
      <SubmitForm onSubmit={onSubmit} className="space-y-4">
        {(busy) => (
          <>
            <Field label="Category" htmlFor="quick-budget-category">
              <SimpleSelect id="quick-budget-category" value={category} onChange={setCategory} options={EXPENSE_CATEGORIES} />
            </Field>
            <Field label={`Limit (${currencySymbol})`} htmlFor="quick-budget-limit">
              <Input id="quick-budget-limit" type="number" placeholder="e.g. 5000" required value={limit} onChange={(e) => setLimit(e.target.value)} />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Set Budget'}</Button>
            </DialogFooter>
          </>
        )}
      </SubmitForm>
    </FormDialog>
  );
}
