import { cn } from "../../lib/utils";

export type TianfuIconMode =
  /** The mark at rest. */
  | "static"
  /** A highlight runs along the m: an agent at work, loading, waiting. */
  | "think"
  /** Tile pops in and the m rises from below — app launch, sign-in. */
  | "intro"
  /** `intro`, then `think` until whatever is loading unmounts it. */
  | "launch";

interface TianfuIconProps extends Omit<React.ComponentProps<"svg">, "mode"> {
  mode?: TianfuIconMode;
  /** `circle` is the avatar form; the m sits the same way inside it. */
  shape?: "square" | "circle";
  /**
   * Rendered size in px. Sets width/height and the edge thickness, which the
   * spec pins to at least 1px. Omit to size with `className` (1em default).
   */
  size?: number;
  /** Accessible name. Without one the mark is decorative. */
  title?: string;
}

export function TianfuIcon({
  mode = "static", shape = "square", size, title, className, style, ...props
}: TianfuIconProps) {
  return (
    <svg viewBox="0 0 64 64" role={title ? "img" : undefined}
      aria-label={title} aria-hidden={title ? undefined : true}
      className={cn("inline-block shrink-0", size == null && "size-[1em]",
        (mode === "think" || mode === "launch") && "motion-safe:animate-pulse", className)}
      style={{ ...(size != null && { width: size, height: size }), ...style }} {...props}>
      <rect width="64" height="64" rx={shape === "circle" ? 32 : 14} fill="#075B68" />
      <path fill="#FFFFFF" d="M12 15 54 15 49 22 35 22 28 50 19 50 26 22 10 22Z" />
      <path fill="#86E5CE" d="M37 28 52 28 47 35 35 35ZM34 40 44 40 39 47 32 47Z"/>
    </svg>
  );
}
