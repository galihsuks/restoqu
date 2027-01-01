import { useState } from "react";
import { useDeleteLogMutation } from "@/api/log/logQuery";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field, Input } from "@/components/ui/Field";
import { RequestError } from "@/components/ui/RequestError";

export const DeleteLogDialog = ({
  initialDate,
  onClose,
  onDeleted,
}: {
  initialDate?: string;
  onClose: () => void;
  onDeleted: (date: string) => void;
}) => {
  const [date, setDate] = useState(initialDate ?? "");
  const remove = useDeleteLogMutation();
  return (
    <Dialog
      title="Delete daily log"
      onClose={() => {
        if (!remove.isPending) onClose();
      }}
    >
      <Field label="Log date (server time)">
        <Input
          type="date"
          max="9999-12-31"
          required
          value={date}
          disabled={remove.isPending}
          onChange={(event) => {
            setDate(event.target.value);
            remove.reset();
          }}
        />
      </Field>
      <div className="space-y-2 text-xs menu:text-sm">
        {date && (
          <p>
            Delete <strong>{date}.log</strong> permanently?
          </p>
        )}
        <p className="text-danger">
          This deletes every entry for the selected date, regardless of the active filters. This
          cannot be undone.
        </p>
      </div>
      <RequestError error={remove.error} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="plain" disabled={remove.isPending} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={!date || remove.isPending}
          onClick={() => remove.mutate(date, { onSuccess: (result) => onDeleted(result.date) })}
        >
          {remove.isPending ? "Deleting…" : "Delete file"}
        </Button>
      </div>
    </Dialog>
  );
};
