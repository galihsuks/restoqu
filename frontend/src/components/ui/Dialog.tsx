import { useEffect, useRef, useId } from "react";
import { X } from "lucide-react";
import { IconButton } from "@/components/ui/Button";

export const Dialog = ({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90svh] w-[min(92vw,32rem)] space-y-5 overflow-y-auto rounded-2xl bg-surface p-6 text-dark shadow-xl backdrop:bg-dark/60"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl" id={titleId}>
          {title}
        </h2>
        <IconButton label="Close" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      {children}
    </dialog>
  );
};
