import "../styles/hoverExtendedFab.css";

import { ExtendedFab } from "material/react";
import type { ComponentProps, ComponentRef, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";

type ExtendedFabProps = ComponentProps<typeof ExtendedFab>;
type HoverExtendedFabProps = Omit<
    ExtendedFabProps,
    | "children"
    | "className"
    | "onClick"
    | "onPointerEnter"
    | "onPointerLeave"
    | "onFocus"
    | "onBlur"
> & {
    children?: ReactNode;
    className?: string;
    onClick?: ExtendedFabProps["onClick"];
    onPointerEnter?: ExtendedFabProps["onPointerEnter"];
    onPointerLeave?: ExtendedFabProps["onPointerLeave"];
    onFocus?: ExtendedFabProps["onFocus"];
    onBlur?: ExtendedFabProps["onBlur"];
};

export default function HoverExtendedFab({
    children,
    className,
    onClick,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
}: HoverExtendedFabProps) {
    const fabRef = useRef<ComponentRef<typeof ExtendedFab>>(null);
    const [fabHovered, setFabHovered] = useState(false);
    const [fabFocused, setFabFocused] = useState(false);

    useLayoutEffect(() => {
        if (fabHovered || fabFocused) {
            fabRef.current?.component?.expand();
        } else {
            fabRef.current?.component?.collapse();
        }
    }, [fabHovered, fabFocused]);

    return (
        <ExtendedFab
            {...props}
            ref={fabRef}
            className={["hover-extended-fab", className]
                .filter(Boolean)
                .join(" ")}
            onPointerEnter={(event) => {
                setFabHovered(true);
                onPointerEnter?.(event);
            }}
            onPointerLeave={(event) => {
                setFabHovered(false);
                onPointerLeave?.(event);
            }}
            onFocus={(event) => {
                setFabFocused(true);
                onFocus?.(event);
            }}
            onBlur={(event) => {
                setFabFocused(false);
                onBlur?.(event);
            }}
            onClick={onClick}
        >
            {children}
        </ExtendedFab>
    );
}