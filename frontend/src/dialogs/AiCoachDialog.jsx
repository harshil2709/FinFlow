import { useEffect, useRef } from 'react';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FormDialog from '@/components/common/FormDialog';
import { cn } from '@/lib/utils';

const PROMPTS = [
  { label: 'How to save more?', query: 'How can I save more money this month?' },
  { label: 'Budget leaks', query: 'Analyze my spending habits and budget leaks' },
  { label: 'Investment advice', query: 'What is the best way to invest my savings?' },
];

export default function AiCoachDialog({ open, onClose, messages, loading, query, setQuery, onSubmit }) {
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open, messages, loading]);

  return (
    <FormDialog open={open} onClose={onClose} title="FinFlow AI Financial Coach" description="Personalized advice and smart budgeting assistance">
      <div className="flex flex-wrap gap-2">
        {PROMPTS.map((p) => (
          <Button key={p.label} type="button" variant="outline" size="sm" className="rounded-full" disabled={loading} onClick={(e) => onSubmit(e, p.query)}>
            {p.label}
          </Button>
        ))}
      </div>

      <div className="flex h-72 flex-col gap-3 overflow-y-auto rounded-lg border bg-background p-3" aria-live="polite">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              'max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed whitespace-pre-line',
              msg.sender === 'user' ? 'self-end bg-primary text-primary-foreground' : 'self-start bg-muted'
            )}
          >
            {msg.text}
          </div>
        ))}
        {loading && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> FinFlow AI is thinking...
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="flex gap-2">
        <Input aria-label="Ask AI Coach" placeholder="Ask AI Coach a question..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button type="submit" disabled={loading}><Send /> Send</Button>
      </form>
    </FormDialog>
  );
}
