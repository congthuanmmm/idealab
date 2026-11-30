/* eslint-disable @next/next/no-img-element */
export function ProductIcon({ src, name, size = 32 }: { src?: string; name: string; size?: number }) {
  if (!src)
    return (
      <span style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-lg bg-border text-xs font-bold">
        {name.slice(0, 1)}
      </span>
    );
  return <img src={src} alt={name} width={size} height={size} loading="lazy" className="shrink-0 rounded-lg border border-border object-cover" style={{ width: size, height: size }} />;
}
