import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function Field({ label, htmlFor, className, children }) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
