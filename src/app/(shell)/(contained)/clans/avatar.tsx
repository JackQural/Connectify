/** A round picture, or the first letter of the name when there is none. */
export function Avatar({ name, url, size = "md" }: { name: string; url: string | null; size?: "sm" | "md" | "lg" }) {
  const px = { sm: "h-8 w-8 text-xs", md: "h-12 w-12 text-base", lg: "h-16 w-16 text-xl" }[size];
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- avatars come from many hosts
    return <img src={url} alt="" className={`${px} shrink-0 rounded-full border border-hairline object-cover`} />;
  }
  return (
    <div
      aria-hidden
      className={`${px} flex shrink-0 items-center justify-center rounded-full border border-primary-border bg-primary-soft font-mono font-bold text-primary`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
