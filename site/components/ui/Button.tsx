import Link from 'next/link';
import type { ReactNode } from 'react';

type ButtonProps = {
  variant?: 'primary' | 'secondary';
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  size?: 'sm' | 'md';
  className?: string;
};

export default function Button({ variant = 'primary', children, href, onClick, size = 'md', className = '' }: ButtonProps) {
  const sizeClass = size === 'sm' ? 'px-4 py-2 text-eyebrow' : 'px-7 py-3.5 text-caption';
  const variantClass =
    variant === 'primary'
      ? 'bg-copper text-black hover:bg-copperLight'
      : 'border border-copper bg-transparent text-cream hover:border-copperLight hover:text-white';
  const classes = `inline-flex items-center justify-center rounded px-4 font-body font-semibold uppercase tracking-wider transition-colors ${sizeClass} ${variantClass} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
