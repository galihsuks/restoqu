import { Input } from "@/components/ui/Field";
import { imageUrl, isRemoteImage } from "@/utils/envReader";
import { useState, useEffect } from "react";
import { ImagePlus, Link2, Upload, X } from "lucide-react";
import { imageLinkSchema } from "@/schemas/imageSchema";

interface Props {
  current?: string;
  image?: File | string;
  disabled: boolean;
  onChange: (image?: File | string) => void;
  compact?: boolean;
}

export const ImageField = ({ current, image, disabled, onChange, compact = false }: Props) => {
  const existingLink = current && isRemoteImage(current) ? current : "";
  const [mode, setMode] = useState<"upload" | "url">(existingLink ? "url" : "upload");
  const [preview, setPreview] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const [fileError, setFileError] = useState("");
  const file = image instanceof File ? image : undefined;
  const link = typeof image === "string" ? image : existingLink;
  const result = imageLinkSchema.safeParse(link);
  const invalid = mode === "url" && (!!link || !!existingLink) && !result.success;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = file ? preview : mode === "url" && result.success ? result.data : imageUrl(current);
  const broken = !!src && failed === src;
  const reset = () => {
    setFailed(undefined);
    setFileError("");
    onChange(undefined);
  };
  return (
    <fieldset disabled={disabled} className={compact ? "w-64 max-w-full" : "w-full"}>
      <legend className="text-sm text-secondary mb-2">Image (optional)</legend>
      <div className="flex bg-light rounded-lg p-1 mb-2 gap-1">
        {(["upload", "url"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            className={
              "flex flex-1 items-center justify-center gap-1 rounded-md text-sm py-1 cursor-pointer " +
              (mode === value ? "bg-surface text-primary shadow-sm" : "text-muted")
            }
            onClick={() => {
              if (mode !== value) {
                reset();
                setMode(value);
              }
            }}
          >
            {value === "upload" ? (
              <>
                <Upload size={14} />
                Upload
              </>
            ) : (
              <>
                <Link2 size={14} />
                URL
              </>
            )}
          </button>
        ))}
      </div>
      {mode === "url" && (
        <Input
          aria-label="Public image URL"
          type="url"
          placeholder="https://example.com/image.jpg"
          className="mb-2"
          value={link}
          onChange={(event) => {
            setFailed(undefined);
            const value = event.target.value.trim();
            onChange(value === existingLink ? undefined : value);
          }}
          ref={(input) => {
            input?.setCustomValidity(
              invalid
                ? "Enter a valid public HTTP or HTTPS URL."
                : broken && !!image
                  ? "The image could not be loaded."
                  : "",
            );
          }}
        />
      )}
      <div className={compact ? "flex items-center gap-2" : "flex flex-col gap-2"}>
        {mode === "upload" ? (
          <label
            className={
              compact
                ? "flex items-center gap-2 cursor-pointer text-sm text-primary focus-within:ring-2"
                : "group relative flex aspect-square w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-light text-muted hover:border-primary focus-within:ring-2"
            }
          >
            <input
              className="sr-only"
              type="file"
              ref={(input) => {
                input?.setCustomValidity(fileError);
              }}
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const input = event.currentTarget;
                const selected = input.files?.[0];
                input.value = "";
                if (!selected) return;
                const error =
                  selected.size > 5 * 1024 * 1024 ||
                  !["image/jpeg", "image/png", "image/webp"].includes(selected.type)
                    ? "Choose a JPEG, PNG or WebP image up to 5 MB."
                    : "";

                setFileError(error);
                if (!error) {
                  setFailed(undefined);
                  onChange(selected);
                }
              }}
            />
            {src && !broken && (
              <img
                className={compact ? "w-20 h-12 object-cover rounded-md" : "size-full object-cover"}
                src={src}
                alt="Image preview"
                onError={() => setFailed(src)}
              />
            )}
            <span
              className={
                compact
                  ? "flex gap-1 items-center"
                  : src && !broken
                    ? "absolute inset-0 flex flex-col items-center justify-center gap-2 bg-dark/60 text-surface opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                    : "flex flex-col items-center gap-2"
              }
            >
              <ImagePlus size={compact ? 16 : 42} />
              {src ? "Change image" : "Choose image"}
            </span>
          </label>
        ) : (
          src &&
          !invalid &&
          !broken && (
            <img
              src={src}
              alt="Image preview"
              referrerPolicy="no-referrer"
              className={
                compact
                  ? "w-20 h-12 object-cover rounded-md"
                  : "w-full aspect-square object-cover rounded-2xl"
              }
              onError={() => setFailed(src)}
            />
          )
        )}
        {(image !== undefined || fileError) && (
          <button
            type="button"
            className="flex items-center text-sm gap-1 text-muted cursor-pointer"
            onClick={reset}
          >
            <X size={16} />
            Reset
          </button>
        )}
      </div>
      {invalid ? (
        <p role="alert" className="text-sm text-danger">
          Enter a valid public HTTP or HTTPS URL.
        </p>
      ) : (
        broken && (
          <p role="alert" className="text-sm text-danger">
            Image unavailable. Check the source.
          </p>
        )
      )}
      {fileError && (
        <p role="alert" className="text-sm text-danger">
          {fileError}
        </p>
      )}
    </fieldset>
  );
};
