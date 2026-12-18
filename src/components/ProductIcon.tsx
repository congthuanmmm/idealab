import Image from "next/image";

export function ProductIcon({ src, name, size = 32 }: { src?: string; name: string; size?: number }) {
  const monogram = name.trim().slice(0, 1).toUpperCase() || "?";
  const boxStyle = { width: size, height: size, minWidth: size, minHeight: size };

  if (!src) {
    return (
      <span
        style={boxStyle}
        className="inline-grid shrink-0 place-items-center rounded-[9px] border border-border bg-surface-subtle font-mono text-xs font-semibold text-foreground"
      >
        {monogram}
      </span>
    );
  }

  return (
    <span
      style={boxStyle}
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-[9px] border border-border bg-surface-subtle"
    >
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        sizes={`${size}px`}
        className="size-full object-cover"
      />
    </span>
  );
}
