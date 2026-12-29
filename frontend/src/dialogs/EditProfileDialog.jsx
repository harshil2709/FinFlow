import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import Field from '@/components/common/Field';
import FormDialog from '@/components/common/FormDialog';

export default function EditProfileDialog({ open, onClose, name, setName, onSubmit }) {
  return (
    <FormDialog open={open} onClose={onClose} className="sm:max-w-md" title="Edit Profile" description="Change the name shown across FinFlow.">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full Name" htmlFor="profile-name">
          <Input id="profile-name" placeholder="Enter your full name" required value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Changes</Button>
        </DialogFooter>
      </form>
    </FormDialog>
  );
}
