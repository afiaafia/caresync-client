"use client";

import Image from "next/image";
import { useState } from "react";

interface AvatarProps {
  src?: string | null;
  image?: string | null;
  alt?: string;
  name?: string;
  fallbackText?: string;
  size?: "sm" | "md" | "lg" | "xl" | number;
  className?: string;
}

export function Avatar({
  src,
  image,
  alt,
  name,
  fallbackText,
  size = "md",
  className = "",
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  const imageUrl = image || src;
  const displayName = alt || name || fallbackText || "User";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  const sizeClasses =
    typeof size === "number"
      ? ""
      : size === "sm"
      ? "h-8 w-8 text-xs"
      : size === "lg"
      ? "h-14 w-14 text-base"
      : size === "xl"
      ? "h-20 w-20 text-xl"
      : "h-10 w-10 text-sm";

  const customStyle =
    typeof size === "number"
      ? { width: `${size}px`, height: `${size}px` }
      : undefined;

  if (imageUrl && !imgError) {
    const renderedSize =
      typeof size === "number"
        ? size
        : size === "sm"
          ? 32
          : size === "lg"
            ? 56
            : size === "xl"
              ? 80
              : 40;
    return (
      <Image
        src={imageUrl}
        alt={displayName}
        width={renderedSize}
        height={renderedSize}
        onError={() => setImgError(true)}
        className={`rounded-full object-cover object-[center_10%] bg-emerald-50 text-emerald-700 ${sizeClasses} ${className}`}
        unoptimized
      />
    );
  }

  return (
    <div
      style={customStyle}
      aria-label={displayName}
      className={`inline-flex items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-800 ${sizeClasses} ${className}`}
    >
      {initials}
    </div>
  );
}

export default Avatar;
