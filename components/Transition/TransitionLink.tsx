"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { usePageTransition } from "./TransitionProvider";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  label?: string; // optional word to show on the doors
};

export default function TransitionLink({ href, label, onClick, children, ...rest }: Props) {
  const { navigate } = usePageTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e); // still run any onClick the caller passed (e.g. close the menu)
    if (e.defaultPrevented) return;

    // Cmd/Ctrl/Shift-click means "open in a new tab": leave that to the browser
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    e.preventDefault(); // stop the instant page change...
    navigate(href, label); // ...and play the transition instead
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}