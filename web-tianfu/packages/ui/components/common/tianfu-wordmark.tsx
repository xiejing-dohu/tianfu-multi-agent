import { cn } from "../../lib/utils";

interface TianfuWordmarkProps extends React.ComponentProps<"svg"> {
  title?: string;
  writeDelayMs?: number;
  hop?: boolean;
}

export function TianfuWordmark({ title = "天覆科技", className, writeDelayMs: _delay, hop: _hop, ...props }: TianfuWordmarkProps) {
  return (
    <svg viewBox="0 0 106 26" role="img" aria-label={title}
      className={cn("inline-block h-[1em] w-auto shrink-0", className)} {...props}>
      <text x="0" y="22" fontSize="24" fontWeight="700" fill="currentColor" textLength="104" lengthAdjust="spacingAndGlyphs">天覆科技</text>
    </svg>
  );
}
