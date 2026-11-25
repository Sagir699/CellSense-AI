import { useState } from "react";
export default function PhoneImage({
  src,
  name,
  className = "",
}: {
  src?: string | null;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const fallback = !src || failed === src;
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
    >
      <img
        src={fallback ? "/branding/placeholder.webp" : src}
        alt={fallback ? "Illustrative smartphone placeholder" : name}
        onError={() => setFailed(src ?? "")}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain"
      />
      {fallback && (
        <span className="absolute bottom-1 rounded bg-white/90 px-2 text-[10px] text-gray-600">
          Illustrative preview
        </span>
      )}
    </div>
  );
}
