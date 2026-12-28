// Minimal className joiner. Swap for `clsx` + `tailwind-merge` if the project uses them.
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
