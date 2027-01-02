import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Tooltip } from "./Tooltip";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

/** Icon-only button. Its `aria-label` doubles as the tooltip. */
export function IconButton({
  className,
  type = "button",
  children,
  ...props
}: IconButtonProps) {
  const tooltip = props["aria-label"];
  const button = (
    <button
      type={type}
      className={cn(
        "risn:inline-flex risn:items-center risn:justify-center risn:rounded-md risn:text-gray-700 risn:hover:bg-gray-100 risn:dark:text-gray-200 risn:dark:hover:bg-gray-800",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );

  if (!tooltip) return button;
  return <Tooltip label={tooltip}>{button}</Tooltip>;
}
