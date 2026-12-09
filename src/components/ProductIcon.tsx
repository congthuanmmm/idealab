import Image from "next/image";

export function ProductIcon({ src, name, size = 36 }: { src?: string; name: string; size?: number }) {
  if (!src) {
    return (
      <span
        style={{ width: size, height: size }}
        className="grid shrink-0 place-items-center rounded-lg bg-surface-subtle text-sm font-bold text-foreground"
      >
        {name.slice(0, 1)}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={name}
      width={size}
      height={size}
      sizes={`${size}px`}
      className="shrink-0 rounded-lg border border-border bg-card object-cover"
      style={{ width: size, height: size }}
    />
  );
}
