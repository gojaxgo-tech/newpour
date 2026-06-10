import Image from 'next/image';

export default function ImageFrame({
  src,
  alt,
  aspect = 'aspect-[3/2]',
  initial
}: {
  src?: string;
  alt: string;
  aspect?: string;
  initial?: string;
}) {
  if (!src) {
    return (
      <div className={`flex ${aspect} items-center justify-center bg-blackSoft`}>
        <span className="font-display text-5xl font-bold text-copper">{initial}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-blackSoft ${aspect}`}>
      <Image src={src} alt={alt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
      <div className="absolute inset-0 bg-black opacity-0 transition-opacity duration-300 group-hover:opacity-20" />
    </div>
  );
}
