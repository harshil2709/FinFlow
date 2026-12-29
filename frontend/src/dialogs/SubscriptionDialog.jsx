import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';
import SimpleSelect from '@/components/common/SimpleSelect';
import SubmitForm from '@/components/common/SubmitForm';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

const CYCLES = [{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }];

export default function SubscriptionDialog({
  open, onClose, editing, currencySymbol, onSubmit,
  title, setTitle, amount, setAmount, cycle, setCycle, category, setCategory, dueDate, setDueDate,
}) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Subscription' : 'New Subscription'}
      description="Recurring bills appear on your auto-debit timeline."
    >
      <SubmitForm onSubmit={onSubmit} className="space-y-4">
        {(busy) => (
          <>
            <Field label="Subscription Name" htmlFor="sub-title">
              <Input id="sub-title" placeholder="e.g. Spotify Premium" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={`Amount (${currencySymbol})`} htmlFor="sub-amount">
                <Input id="sub-amount" type="number" placeholder="e.g. 199" required value={amount} onChange={(e) => setAmount(e.target.value)} />
              </Field>
              <Field label="Billing Cycle" htmlFor="sub-cycle">
                <SimpleSelect id="sub-cycle" value={cycle} onChange={setCycle} options={CYCLES} />
              </Field>
              <Field label="Category" htmlFor="sub-category">
                <SimpleSelect id="sub-category" value={category} onChange={setCategory} options={EXPENSE_CATEGORIES} />
              </Field>
              <Field label="Next Due Date" htmlFor="sub-due">
                <Input id="sub-due" type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </Field>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Update' : 'Add Subscription'}</Button>
            </DialogFooter>
          </>
        )}
      </SubmitForm>
    </FormDialog>
  );
}
