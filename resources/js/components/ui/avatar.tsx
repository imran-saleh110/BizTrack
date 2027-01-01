import * as React from 'react';
import { cn } from '@/lib/utils';

type ImageLoadingStatus = 'loading' | 'loaded' | 'error';

const AvatarContext = React.createContext<{
    status: ImageLoadingStatus;
    setStatus: (status: ImageLoadingStatus) => void;
}>({
    status: 'loading',
    setStatus: () => {},
});

function Avatar({ className, ...props }: React.ComponentProps<'span'>) {
    const [status, setStatus] = React.useState<ImageLoadingStatus>('loading');

    return (
        <AvatarContext.Provider value={{ status, setStatus }}>
            <span
                data-slot="avatar"
                className={cn(
                    'relative flex size-8 shrink-0 overflow-hidden rounded-full',
                    className,
                )}
                {...props}
            />
        </AvatarContext.Provider>
    );
}

function AvatarImage({
    className,
    src,
    onLoad,
    onError,
    ...props
}: React.ComponentProps<'img'>) {
    const { status, setStatus } = React.useContext(AvatarContext);

    React.useEffect(() => {
        if (!src) {
            setStatus('error');
        } else {
            setStatus('loading');
        }
    }, [src, setStatus]);

    if (!src || status === 'error') {
        return null;
    }

    return (
        <img
            data-slot="avatar-image"
            src={src}
            onLoad={(e) => {
                setStatus('loaded');
                onLoad?.(e);
            }}
            onError={(e) => {
                setStatus('error');
                onError?.(e);
            }}
            className={cn(
                'aspect-square size-full',
                status !== 'loaded' && 'hidden',
                className,
            )}
            {...props}
        />
    );
}

function AvatarFallback({ className, ...props }: React.ComponentProps<'span'>) {
    const { status } = React.useContext(AvatarContext);

    if (status === 'loaded') {
        return null;
    }

    return (
        <span
            data-slot="avatar-fallback"
            className={cn(
                'bg-muted flex size-full items-center justify-center rounded-full',
                className,
            )}
            {...props}
        />
    );
}

export { Avatar, AvatarImage, AvatarFallback };
