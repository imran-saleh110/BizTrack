import { CheckIcon } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

type CheckboxProps = Omit<React.ComponentProps<'input'>, 'type' | 'onChange'> & {
    onCheckedChange?: (checked: boolean) => void;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
};

function Checkbox({
    className,
    checked,
    defaultChecked,
    onCheckedChange,
    onChange,
    disabled,
    ...props
}: CheckboxProps) {
    const [internalChecked, setInternalChecked] = React.useState(
        defaultChecked ?? false,
    );
    const isControlled = checked !== undefined;
    const isChecked = isControlled ? checked : internalChecked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) {
            setInternalChecked(e.target.checked);
        }
        onChange?.(e);
        onCheckedChange?.(e.target.checked);
    };

    return (
        <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
            <input
                type="checkbox"
                data-slot="checkbox"
                data-state={isChecked ? 'checked' : 'unchecked'}
                checked={isControlled ? checked : undefined}
                defaultChecked={isControlled ? undefined : defaultChecked}
                onChange={handleChange}
                disabled={disabled}
                className={cn(
                    'peer border-input checked:bg-primary checked:text-primary-foreground checked:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 appearance-none rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
                    className,
                )}
                {...props}
            />
            <CheckIcon
                data-slot="checkbox-indicator"
                className="text-primary-foreground pointer-events-none absolute size-3.5 opacity-0 transition-none peer-checked:opacity-100"
            />
        </span>
    );
}

export { Checkbox };
