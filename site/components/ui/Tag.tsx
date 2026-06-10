export default function Tag({ label, variant = 'outline' }: { label: string; variant?: 'copper' | 'outline' }) {
  const classes =
    variant === 'copper'
      ? 'bg-copper text-black'
      : 'border border-blackBorder text-creamMuted';
  return (
    <span className={`inline-flex rounded px-2 py-1 font-body text-xs font-semibold uppercase tracking-widest ${classes}`}>
      {label}
    </span>
  );
}
