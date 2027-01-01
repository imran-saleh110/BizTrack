import * as React from 'react';
import { createPortal } from 'react-dom';
import { Slot } from '@/lib/slot';
import { cn } from '@/lib/utils';

const TooltipProviderContext = React.createContext<{ delayDuration: number }>({
    delayDuration: 0,
});

function TooltipProvider({
    delayDuration = 0,
    children,
}: {
    delayDuration?: number;
    children: React.ReactNode;
}) {
    return (
        <TooltipProviderContext.Provider value={{ delayDuration }}>
            {children}
        </TooltipProviderContext.Provider>
    );
}

type TooltipContextValue = {
    open: boolean;
    setOpen: (open: boolean) => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    delayDuration: number;
};

const TooltipContext = React.createContext<TooltipContextValue>({
    open: false,
    setOpen: () => {},
    triggerRef: { current: null },
    delayDuration: 0,
});

function Tooltip({
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    delayDuration: propDelay,
    children,
}: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    delayDuration?: number;
    children: React.ReactNode;
}) {
    const provider = React.useContext(TooltipProviderContext);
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
        <TooltipContext.Provider
            value={{
                open,
                setOpen,
                triggerRef,
                delayDuration: propDelay ?? provider.delayDuration,
            }}
        >
            {children}
        </TooltipContext.Provider>
    );
}

function TooltipTrigger({
    asChild = false,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...props
}: React.ComponentProps<'button'> & { asChild?: boolean }) {
    const { setOpen, triggerRef, delayDuration } =
        React.useContext(TooltipContext);
    const timerRef = React.useRef<number | undefined>(undefined);
    const Comp = asChild ? Slot : 'button';

    const show = () => {
        window.clearTimeout(timerRef.current);
        if (delayDuration > 0) {
            timerRef.current = window.setTimeout(
                () => setOpen(true),
                delayDuration,
            );
        } else {
            setOpen(true);
        }
    };

    const hide = () => {
        window.clearTimeout(timerRef.current);
        setOpen(false);
    };

    React.useEffect(() => () => window.clearTimeout(timerRef.current), []);

    return (
        <Comp
            ref={triggerRef as React.Ref<HTMLButtonElement>}
            data-slot="tooltip-trigger"
            onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
                show();
                onMouseEnter?.(e);
            }}
            onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
                hide();
                onMouseLeave?.(e);
            }}
            onFocus={(e: React.FocusEvent<HTMLButtonElement>) => {
                show();
                onFocus?.(e);
            }}
            onBlur={(e: React.FocusEvent<HTMLButtonElement>) => {
                hide();
                onBlur?.(e);
            }}
            {...props}
        />
    );
}

function TooltipContent({
    className,
    side = 'top',
    sideOffset = 4,
    hidden,
    children,
    style,
    ...props
}: React.ComponentProps<'div'> & {
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
}) {
    const { open, triggerRef } = React.useContext(TooltipContext);
    const [coords, setCoords] = React.useState<{
        top: number;
        left: number;
    } | null>(null);

    React.useLayoutEffect(() => {
        if (!open || hidden || !triggerRef.current) {
            return;
        }
        const rect = triggerRef.current.getBoundingClientRect();
        if (side === 'right') {
            setCoords({
                top: rect.top + rect.height / 2,
                left: rect.right + sideOffset,
            });
        } else if (side === 'left') {
            setCoords({
                top: rect.top + rect.height / 2,
                left: rect.left - sideOffset,
            });
        } else if (side === 'bottom') {
            setCoords({
                top: rect.bottom + sideOffset,
                left: rect.left + rect.width / 2,
            });
        } else {
            setCoords({
                top: rect.top - sideOffset,
                left: rect.left + rect.width / 2,
            });
        }
    }, [open, hidden, side, sideOffset, triggerRef]);

    if (!open || hidden || typeof document === 'undefined' || !coords) {
        return null;
    }

    const transformClass =
        side === 'right'
            ? '-translate-y-1/2'
            : side === 'left'
              ? '-translate-x-full -translate-y-1/2'
              : side === 'bottom'
                ? '-translate-x-1/2'
                : '-translate-x-1/2 -translate-y-full';

    return createPortal(
        <div
            role="tooltip"
            data-slot="tooltip-content"
            data-side={side}
            style={{
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                ...style,
            }}
            className={cn(
                'bg-primary text-primary-foreground animate-in fade-in-0 zoom-in-95 z-50 max-w-sm rounded-md px-3 py-1.5 text-xs',
                transformClass,
                className,
            )}
            {...props}
        >
            {children}
        </div>,
        document.body,
    );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
