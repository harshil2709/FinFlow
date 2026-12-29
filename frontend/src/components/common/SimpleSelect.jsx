import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

// `options` is a list of strings or { value, label } pairs
export default function SimpleSelect({ id, value, onChange, options, className, ...props }) {
  return (
    // Radix can emit an empty value while options swap; never let that overwrite state
    <Select value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger id={id} className={cn('w-full bg-card', className)} {...props}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => {
          const { value: v, label } = typeof option === 'string' ? { value: option, label: option } : option;
          return <SelectItem key={v} value={v}>{label}</SelectItem>;
        })}
      </SelectContent>
    </Select>
  );
}
