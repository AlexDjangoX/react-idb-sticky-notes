import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '../lib/cn';
import { Tooltip } from './Tooltip';

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  tooltip?: string;
};

export function IconButton({
  className,
  type = 'button',
  children,
  tooltip,
  ...props
}: IconButtonProps) {
  const button = (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800',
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
