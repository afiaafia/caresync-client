export function Avatar({
  name,
  image,
  className = "",
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  let backgroundImage: string | undefined;
  if (image) {
    try {
      const url = new URL(image);
      if (url.protocol === "https:" || url.protocol === "http:") {
        backgroundImage = `url(${JSON.stringify(url.href)})`;
      }
    } catch {
      backgroundImage = undefined;
    }
  }

  return (
    <span
      aria-label={`${name || "Account"} avatar`}
      className={`flex shrink-0 items-center justify-center rounded-full bg-teal-100 bg-cover bg-center font-bold text-teal-950 ${className}`}
      style={backgroundImage ? { backgroundImage } : undefined}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
