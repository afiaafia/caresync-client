"use client";

import Image from "next/image";
import { useState } from "react";

export function Avatar({
  name,
  image,
  className = "",
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  let validImage: string | undefined;
  if (image && image !== failedImage) {
    try {
      const url = new URL(image);
      if (url.protocol === "https:" || url.protocol === "http:") {
        validImage = url.href;
      }
    } catch {
      validImage = undefined;
    }
  }

  return (
    <span
      aria-label={`${name || "Account"} avatar`}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 font-bold text-teal-950 ${className}`}
      role="img"
    >
      <span aria-hidden="true">{name.trim().charAt(0).toUpperCase() || "?"}</span>
      {validImage && (
        <Image
          alt=""
          className="object-cover"
          fill
          onError={() => setFailedImage(validImage ?? null)}
          sizes="96px"
          src={validImage}
          unoptimized
        />
      )}
    </span>
  );
}
