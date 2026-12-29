import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export default function FormDialog({ open, onClose, title, description, className, children }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      {/* Clicking outside must not discard a half-filled form */}
      <DialogContent
        className={cn('max-h-[90vh] overflow-y-auto', className)}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
