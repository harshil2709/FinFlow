import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';
import SimpleSelect from '@/components/common/SimpleSelect';
import SubmitForm from '@/components/common/SubmitForm';
import { GOAL_CATEGORIES } from '@/lib/constants';
import { formatMoney } from '@/lib/format';

export function NewGoalDialog({
  open, onClose, currencySymbol, onSubmit,
  title, setTitle, target, setTarget, current, setCurrent, date, setDate, category, setCategory,
}) {
  return (
    <FormDialog open={open} onClose={onClose} title="New Savings Goal" description="Set a target amount and a date to reach it.">
      <SubmitForm onSubmit={onSubmit} className="space-y-4">
        {(busy) => (
          <>
            <Field label="Goal Title" htmlFor="goal-title">
              <Input id="goal-title" placeholder="e.g. Emergency Fund, New Laptop" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={`Target Amount (${currencySymbol})`} htmlFor="goal-target">
                <Input id="goal-target" type="number" min="1" placeholder="e.g. 50000" required value={target} onChange={(e) => setTarget(e.target.value)} />
              </Field>
              <Field label={`Starting Balance (${currencySymbol})`} htmlFor="goal-current">
                <Input id="goal-current" type="number" min="0" placeholder="0" value={current} onChange={(e) => setCurrent(e.target.value)} />
              </Field>
              <Field label="Target Date" htmlFor="goal-date">
                <Input id="goal-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
              <Field label="Category" htmlFor="goal-category">
                <SimpleSelect id="goal-category" value={category} onChange={setCategory} options={GOAL_CATEGORIES} />
              </Field>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? 'Creating...' : 'Create Goal'}</Button>
            </DialogFooter>
          </>
        )}
      </SubmitForm>
    </FormDialog>
  );
}

export function DepositDialog({ open, onClose, goal, currencySymbol, amount, setAmount, onSubmit }) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      className="sm:max-w-md"
      title="Deposit Funds"
      description={goal
        ? `Add to “${goal.title}” — ${formatMoney(currencySymbol, Number(goal.currentAmount) || 0)} of ${formatMoney(currencySymbol, Number(goal.targetAmount) || 0)} saved.`
        : ''}
    >
      <SubmitForm onSubmit={onSubmit} className="space-y-4">
        {(busy) => (
          <>
            <Field label={`Deposit Amount (${currencySymbol})`} htmlFor="deposit-amount">
              <Input id="deposit-amount" type="number" min="1" placeholder="e.g. 2500" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? 'Processing...' : 'Confirm Deposit'}</Button>
            </DialogFooter>
          </>
        )}
      </SubmitForm>
    </FormDialog>
  );
}
