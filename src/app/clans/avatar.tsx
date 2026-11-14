/** A round picture, or the first letter of the name when there is none. */
export function Avatar({ name, url, size = "md" }: { name: string; url: string | null; size?: "sm" | "md" | "lg" }) {
  const px = { sm: "h-8 w-8 text-sm", md: "h-12 w-12 text-lg", lg: "h-16 w-16 text-2xl" }[size];
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- avatars come from many hosts
    return <img src={url} alt="" className={`${px} shrink-0 rounded-full object-cover`} />;
  }
  return (
    <div aria-hidden className={`${px} flex shrink-0 items-center justify-center rounded-full bg-black/10 font-semibold dark:bg-white/15`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
