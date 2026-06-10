import EyebrowLabel from './EyebrowLabel';

export default function CopperRule({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="h-px flex-1 bg-copper" />
      <EyebrowLabel label={label} />
      <div className="h-px flex-1 bg-copper" />
    </div>
  );
}
