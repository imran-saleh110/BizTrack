import { CheckIcon, ChevronRightIcon, CircleIcon } from 'lucide-react';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { Slot } from '@/lib/slot';
import { cn } from '@/lib/utils';

type DropdownMenuContextValue = {
    open: boolean;
    setOpen: (open: boolean) => void;
    triggerRef: React.RefObject<HTMLElement | null>;
};

const DropdownMenuContext = React.createContext<DropdownMenuContextValue>({
    open: false,
    setOpen: () => {},
    triggerRef: { current: null },
});

function DropdownMenu({
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    children,
}: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}) {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const triggerRef = React.useRef<HTMLElement | null>(null);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : uncontrolledOpen;

    const setOpen = React.useCallback(
        (next: boolean) => {
            if (!isControlled) {
                setUncontrolledOpen(next);
            }
            onOpenChange?.(next);
        },
        [isControlled, onOpenChange],
    );

    return (
        <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef }}>
            {children}
        </DropdownMenuContext.Provider>
    );
}

function DropdownMenuPortal({ children }: { children: React.ReactNode }) {
    if (typeof document === 'undefined') {
        return null;
    }

    return createPortal(children, document.body);
}

function DropdownMenuTrigger({
    asChild = false,
    onClick,
    ...props
}: React.ComponentProps<'button'> & { asChild?: boolean }) {
    const { open, setOpen, triggerRef } = React.useContext(DropdownMenuContext);
    const Comp = asChild ? Slot : 'button';

    return (
        <Comp
            ref={triggerRef as React.Ref<HTMLButtonElement>}
            type={asChild ? undefined : 'button'}
            aria-expanded={open}
            aria-haspopup="menu"
            data-slot="dropdown-menu-trigger"
            data-state={open ? 'open' : 'closed'}
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                onClick?.(e);
                if (!e.defaultPrevented) {
                    setOpen(!open);
                }
            }}
            {...props}
        />
    );
}

function DropdownMenuContent({
    className,
    side = 'bottom',
    align = 'center',
    sideOffset = 4,
    style,
    ...props
}: React.ComponentProps<'div'> & {
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
}) {
    const { open, setOpen, triggerRef } = React.useContext(DropdownMenuContext);
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const [position, setPosition] = React.useState<{
        top: number;
        left: number;
        minWidth: number;
        ready: boolean;
    } | null>(null);

    const updatePosition = React.useCallback(() => {
        if (!triggerRef.current) {
            return;
        }
        const rect = triggerRef.current.getBoundingClientRect();
        const contentEl = contentRef.current;
        const contentWidth = contentEl?.offsetWidth ?? Math.max(rect.width, 128);
        const contentHeight = contentEl?.offsetHeight ?? 0;
        const padding = 8;

        let effectiveSide = side;
        if (contentHeight > 0) {
            if (
                side === 'bottom' &&
                rect.bottom + sideOffset + contentHeight >
                    window.innerHeight - padding &&
                rect.top - sideOffset - contentHeight >= padding
            ) {
                effectiveSide = 'top';
            } else if (
                side === 'top' &&
                rect.top - sideOffset - contentHeight < padding &&
                rect.bottom + sideOffset + contentHeight <=
                    window.innerHeight - padding
            ) {
                effectiveSide = 'bottom';
            } else if (
                side === 'left' &&
                rect.left - sideOffset - contentWidth < padding &&
                rect.right + sideOffset + contentWidth <=
                    window.innerWidth - padding
            ) {
                effectiveSide = 'right';
            } else if (
                side === 'right' &&
                rect.right + sideOffset + contentWidth >
                    window.innerWidth - padding &&
                rect.left - sideOffset - contentWidth >= padding
            ) {
                effectiveSide = 'left';
            }
        }

        let top = rect.bottom + sideOffset;
        let left = rect.left;

        if (effectiveSide === 'top') {
            top = rect.top - sideOffset - contentHeight;
        } else if (effectiveSide === 'bottom') {
            top = rect.bottom + sideOffset;
        } else if (effectiveSide === 'right') {
            left = rect.right + sideOffset;
            top =
                align === 'end'
                    ? rect.bottom - contentHeight
                    : align === 'center'
                      ? rect.top + rect.height / 2 - contentHeight / 2
                      : rect.top;
        } else if (effectiveSide === 'left') {
            left = rect.left - sideOffset - contentWidth;
            top =
                align === 'end'
                    ? rect.bottom - contentHeight
                    : align === 'center'
                      ? rect.top + rect.height / 2 - contentHeight / 2
                      : rect.top;
        }

        if (effectiveSide === 'top' || effectiveSide === 'bottom') {
            if (align === 'end') {
                left = rect.right - contentWidth;
            } else if (align === 'center') {
                left = rect.left + rect.width / 2 - contentWidth / 2;
            } else {
                left = rect.left;
            }
        }

        if (contentWidth > 0) {
            left = Math.max(
                padding,
                Math.min(left, window.innerWidth - contentWidth - padding),
            );
        }
        if (contentHeight > 0) {
            top = Math.max(
                padding,
                Math.min(top, window.innerHeight - contentHeight - padding),
            );
        }

        setPosition({
            top,
            left,
            minWidth: rect.width,
            ready: contentHeight > 0,
        });
    }, [side, align, sideOffset, triggerRef]);

    React.useLayoutEffect(() => {
        if (!open) {
            setPosition(null);
            return;
        }
        updatePosition();
    }, [open, updatePosition]);

    React.useEffect(() => {
        if (!open) {
            return;
        }
        const handlePointerDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                contentRef.current?.contains(target) ||
                triggerRef.current?.contains(target)
            ) {
                return;
            }
            setOpen(false);
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, setOpen, triggerRef, updatePosition]);

    if (!open) {
        return null;
    }

    return (
        <DropdownMenuPortal>
            <div
                ref={contentRef}
                role="menu"
                data-slot="dropdown-menu-content"
                data-state="open"
                data-side={side}
                style={{
                    position: 'fixed',
                    top: position?.top ?? 0,
                    left: position?.left ?? 0,
                    minWidth: Math.max(position?.minWidth ?? 0, 128),
                    visibility: position?.ready ? 'visible' : 'hidden',
                    ...style,
                }}
                className={cn(
                    'bg-popover text-popover-foreground animate-in fade-in-0 zoom-in-95 z-50 overflow-hidden rounded-md border p-1 shadow-md',
                    className,
                )}
                {...props}
            />
        </DropdownMenuPortal>
    );
}

function DropdownMenuGroup({ ...props }: React.ComponentProps<'div'>) {
    return <div role="group" data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuItem({
    className,
    inset,
    variant = 'default',
    asChild = false,
    disabled,
    onClick,
    ...props
}: React.ComponentProps<'div'> & {
    inset?: boolean;
    variant?: 'default' | 'destructive';
    asChild?: boolean;
    disabled?: boolean;
}) {
    const { setOpen } = React.useContext(DropdownMenuContext);
    const Comp = asChild ? Slot : 'div';

    return (
        <Comp
            role="menuitem"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            data-disabled={disabled ? '' : undefined}
            data-slot="dropdown-menu-item"
            data-inset={inset}
            data-variant={variant}
            onClick={(e: React.MouseEvent<HTMLDivElement>) => {
                if (disabled) {
                    e.preventDefault();
                    return;
                }
                onClick?.(e);
                setOpen(false);
            }}
            className={cn(
                "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive-foreground data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/40 data-[variant=destructive]:focus:text-destructive-foreground data-[variant=destructive]:*:[svg]:!text-destructive-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
        />
    );
}

function DropdownMenuCheckboxItem({
    className,
    children,
    checked,
    onCheckedChange,
    onClick,
    ...props
}: React.ComponentProps<'div'> & {
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}) {
    const { setOpen } = React.useContext(DropdownMenuContext);

    return (
        <div
            role="menuitemcheckbox"
            aria-checked={checked}
            data-slot="dropdown-menu-checkbox-item"
            onClick={(e) => {
                onClick?.(e);
                onCheckedChange?.(!checked);
                setOpen(false);
            }}
            className={cn(
                "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
        >
            <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
                {checked && <CheckIcon className="size-4" />}
            </span>
            {children}
        </div>
    );
}

function DropdownMenuRadioGroup({ ...props }: React.ComponentProps<'div'>) {
    return (
        <div role="group" data-slot="dropdown-menu-radio-group" {...props} />
    );
}

function DropdownMenuRadioItem({
    className,
    children,
    checked,
    ...props
}: React.ComponentProps<'div'> & { checked?: boolean }) {
    return (
        <div
            role="menuitemradio"
            aria-checked={checked}
            data-slot="dropdown-menu-radio-item"
            className={cn(
                "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
        >
            <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
                {checked && <CircleIcon className="size-2 fill-current" />}
            </span>
            {children}
        </div>
    );
}

function DropdownMenuLabel({
    className,
    inset,
    ...props
}: React.ComponentProps<'div'> & {
    inset?: boolean;
}) {
    return (
        <div
            data-slot="dropdown-menu-label"
            data-inset={inset}
            className={cn(
                'px-2 py-1.5 text-sm font-medium data-[inset]:pl-8',
                className,
            )}
            {...props}
        />
    );
}

function DropdownMenuSeparator({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            role="separator"
            data-slot="dropdown-menu-separator"
            className={cn('bg-border -mx-1 my-1 h-px', className)}
            {...props}
        />
    );
}

function DropdownMenuShortcut({
    className,
    ...props
}: React.ComponentProps<'span'>) {
    return (
        <span
            data-slot="dropdown-menu-shortcut"
            className={cn(
                'text-muted-foreground ml-auto text-xs tracking-widest',
                className,
            )}
            {...props}
        />
    );
}

function DropdownMenuSub({ children }: { children: React.ReactNode }) {
    return <div data-slot="dropdown-menu-sub">{children}</div>;
}

function DropdownMenuSubTrigger({
    className,
    inset,
    children,
    ...props
}: React.ComponentProps<'div'> & {
    inset?: boolean;
}) {
    return (
        <div
            data-slot="dropdown-menu-sub-trigger"
            data-inset={inset}
            className={cn(
                'focus:bg-accent focus:text-accent-foreground flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[inset]:pl-8',
                className,
            )}
            {...props}
        >
            {children}
            <ChevronRightIcon className="ml-auto size-4" />
        </div>
    );
}

function DropdownMenuSubContent({
    className,
    ...props
}: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="dropdown-menu-sub-content"
            className={cn(
                'bg-popover text-popover-foreground z-50 min-w-[8rem] overflow-hidden rounded-md border p-1 shadow-lg',
                className,
            )}
            {...props}
        />
    );
}

export {
    DropdownMenu,
    DropdownMenuPortal,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
};
