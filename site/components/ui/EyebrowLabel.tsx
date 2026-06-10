export default function EyebrowLabel({ label, className = '' }: { label: string; className?: string }) {
  return (
    <span className={`font-body text-eyebrow font-semibold uppercase tracking-[0.15em] text-copper ${className}`}>
      {label}
    </span>
  );
}
