import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export const ConfirmDialog = ({
  message,
  show,
  action,
  cancel,
  danger = false,
  busy = false,
}: {
  message: string;
  show: boolean;
  action: () => void;
  cancel: () => void;
  danger?: boolean;
  busy?: boolean;
}) =>
  show ? (
    <Dialog
      title={danger ? "Confirm deletion" : "Confirm change"}
      onClose={() => {
        if (!busy) cancel();
      }}
    >
      <p className="break-words">{message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="plain" disabled={busy} onClick={cancel}>
          Cancel
        </Button>
        <Button variant={danger ? "danger" : "primary"} disabled={busy} onClick={action}>
          {danger ? "Delete" : "Confirm"}
        </Button>
      </div>
    </Dialog>
  ) : null;
