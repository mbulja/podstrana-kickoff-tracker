import React, { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';

interface SearchableSelectProps<T> {
  items: T[];
  value?: number | null;
  onSelect: (id: number) => void;
  getId: (item: T) => number;
  getLabel: (item: T) => string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
}

// Searchable dropdown (Popover + cmdk Command) for long lists — e.g. picking a
// team or match out of dozens, where a plain scrollable <Select> is slow to use.
function SearchableSelect<T>({
  items, value, onSelect, getId, getLabel, placeholder = 'Odaberi...',
  searchPlaceholder = 'Pretraži...', emptyText = 'Nema rezultata.', disabled, className, triggerClassName,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = useState(false);
  // Compare as strings -- some IDs come back from the API as bigint strings
  // rather than numbers, which would otherwise make a numeric === always fail.
  const selected = items.find(item => String(getId(item)) === String(value));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn('w-full justify-between font-normal', !selected && 'text-muted-foreground', triggerClassName)}
        >
          <span className="truncate">{selected ? getLabel(selected) : placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={cn('w-[--radix-popover-trigger-width] p-0', className)}>
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {items.map(item => {
                const id = getId(item);
                return (
                  <CommandItem
                    key={id}
                    value={`${getLabel(item)} ${id}`}
                    onSelect={() => { onSelect(id); setOpen(false); }}
                  >
                    <Check className={cn('mr-2 h-4 w-4', String(id) === String(value) ? 'opacity-100' : 'opacity-0')} />
                    <span className="truncate">{getLabel(item)}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default SearchableSelect;
