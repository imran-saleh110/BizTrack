import * as React from 'react';

function mergeRefs<T>(
    ...refs: Array<React.Ref<T> | undefined>
): React.RefCallback<T> {
    return (value) => {
        for (const ref of refs) {
            if (typeof ref === 'function') {
                ref(value);
            } else if (ref != null) {
                (ref as React.MutableRefObject<T | null>).current = value;
            }
        }
    };
}

function mergeProps(
    slotProps: Record<string, unknown>,
    childProps: Record<string, unknown>,
): Record<string, unknown> {
    const overrideProps: Record<string, unknown> = { ...childProps };

    for (const propName of Object.keys(childProps)) {
        const slotPropValue = slotProps[propName];
        const childPropValue = childProps[propName];

        const isHandler = /^on[A-Z]/.test(propName);
        if (isHandler) {
            if (
                typeof slotPropValue === 'function' &&
                typeof childPropValue === 'function'
            ) {
                overrideProps[propName] = (...args: unknown[]) => {
                    (childPropValue as (...a: unknown[]) => void)(...args);
                    (slotPropValue as (...a: unknown[]) => void)(...args);
                };
            } else if (typeof slotPropValue === 'function') {
                overrideProps[propName] = slotPropValue;
            }
        } else if (propName === 'style') {
            overrideProps[propName] = {
                ...(slotPropValue as React.CSSProperties | undefined),
                ...(childPropValue as React.CSSProperties | undefined),
            };
        } else if (propName === 'className') {
            overrideProps[propName] = [slotPropValue, childPropValue]
                .filter(Boolean)
                .join(' ');
        }
    }

    return { ...slotProps, ...overrideProps };
}

export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
    children?: React.ReactNode;
    ref?: React.Ref<HTMLElement>;
}

export function Slot({ children, ref, ...props }: SlotProps) {
    if (!React.isValidElement<Record<string, unknown>>(children)) {
        return null;
    }

    const childRef = (children as unknown as { ref?: React.Ref<HTMLElement> })
        .ref;
    const merged = mergeProps(props, children.props);

    if (ref || childRef) {
        merged.ref = mergeRefs(ref, childRef);
    }

    return React.cloneElement(children, merged);
}
