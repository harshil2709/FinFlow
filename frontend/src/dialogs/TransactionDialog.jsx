import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';
import SimpleSelect from '@/components/common/SimpleSelect';
import SubmitForm from '@/components/common/SubmitForm';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/constants';

export default function TransactionDialog({
  open, onClose, editing, currencySymbol, onSubmit,
  title, setTitle, amount, setAmount, type, setType, category, setCategory, date, setDate, description, setDescription,
}) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Transaction' : 'New Transaction'}
      description={editing ? 'Update the details of this entry.' : 'Record money coming in or going out.'}
    >
      <SubmitForm onSubmit={onSubmit} className="space-y-4">
        {(busy) => (
          <>
            <Tabs value={type} onValueChange={setType}>
              <TabsList className="w-full">
                <TabsTrigger value="expense">Expense</TabsTrigger>
                <TabsTrigger value="income">Income</TabsTrigger>
              </TabsList>
            </Tabs>

            <Field label="Title" htmlFor="tx-title">
              <Input id="tx-title" placeholder="e.g. Cinema tickets" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={`Amount (${currencySymbol})`} htmlFor="tx-amount">
                <Input id="tx-amount" type="number" placeholder="e.g. 250" required value={amount} onChange={(e) => setAmount(e.target.value)} />
              </Field>
              <Field label="Date" htmlFor="tx-date">
                <Input id="tx-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
            </div>

            <Field label="Category" htmlFor="tx-category">
              <SimpleSelect id="tx-category" value={category} onChange={setCategory} options={type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES} />
            </Field>

            <Field label="Description (Optional)" htmlFor="tx-description">
              <Textarea id="tx-description" placeholder="Additional notes..." className="resize-none" value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={busy}>{busy ? 'Saving...' : editing ? 'Update' : 'Add Transaction'}</Button>
            </DialogFooter>
          </>
        )}
      </SubmitForm>
    </FormDialog>
  );
}
