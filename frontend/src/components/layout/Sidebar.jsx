import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import logoImg from '@/assets/logo.png';
import { NAV_ITEMS } from './navigation';

function SidebarBody({ activeTab, onNavigate, dbStatus }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b px-5">
        <img src={logoImg} alt="" className="size-8 rounded-lg object-cover" />
        <span className="text-base font-semibold tracking-tight">FinFlow</span>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <p className="flex items-center gap-2 text-xs text-muted-foreground" title="Storage status">
          <span className={cn('size-2 shrink-0 rounded-full', dbStatus.connected ? 'bg-success' : 'bg-warning')} />
          {dbStatus.type}
        </p>
      </div>
    </div>
  );
}

export default function Sidebar({ open, onOpenChange, ...props }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card lg:block">
        <SidebarBody {...props} />
      </aside>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-64 gap-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Move between sections of FinFlow</SheetDescription>
          <SidebarBody {...props} />
        </SheetContent>
      </Sheet>
    </>
  );
}
