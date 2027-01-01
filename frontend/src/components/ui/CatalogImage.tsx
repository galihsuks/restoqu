import { useState } from "react";
import { ImageOff } from "lucide-react";
import { imageUrl } from "@/utils/envReader";

interface Props {
  file?: string;
  name: string;
  className: string;
  lazy?: boolean;
}

export const CatalogImage = ({ file, name, className, lazy }: Props) => {
  const [failed, setFailed] = useState<string>();
  const src = imageUrl(file);
  if (!src || failed === src)
    return (
      <span
        role="img"
        aria-label={"Image unavailable for " + name}
        className={"grid place-items-center bg-light text-muted " + className}
      >
        <ImageOff size={20} />
      </span>
    );
  return (
    <img
      alt={name}
      loading={lazy ? "lazy" : "eager"}
      referrerPolicy="no-referrer"
      className={"object-cover " + className}
      src={src}
      onError={() => setFailed(src)}
    />
  );
};
