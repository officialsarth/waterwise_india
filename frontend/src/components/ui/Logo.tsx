import { colors } from "@/design/colors";

/** Water drop mark. The same shape is used by app/icon.svg and the generated touch icon. */
export function DropMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="6" fill={colors.primary.DEFAULT} />
      <path
        d="M16 5.5C16 5.5 8 14.6 8 19.6a8 8 0 0 0 16 0C24 14.6 16 5.5 16 5.5Z"
        fill={colors.surface}
      />
      <path d="M12.2 20a4 4 0 0 0 3 3.6" fill="none" stroke={colors.primary.DEFAULT} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <DropMark />
      <span className="text-lg font-bold tracking-tight text-primary">{name}</span>
    </span>
  );
}
