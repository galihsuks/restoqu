import { useState } from "react";
import { MapPin, Plus, Pencil, Trash2 } from "lucide-react";
import type { Address } from "@/interfaces/address";
import { useAddressesQuery, useDeleteAddressMutation } from "@/api/address/addressQuery";
import { Button, IconButton } from "@/components/ui/Button";
import { RequestError } from "@/components/ui/RequestError";
import { Loader } from "@/components/ui/Loader";
import { EmptyState } from "@/components/ui/Notice";
import { AddressForm } from "@/pages/main/checkout/components/AddressForm";
import { ConfirmDialog } from "./ConfirmDialog";

type Props = {
  onEditingChange?: (active: boolean) => void;
  selected?: string;
  onSelect?: (id: string) => void;
};
export const AddressBook = ({ selected, onSelect, onEditingChange }: Props) => {
  const list = useAddressesQuery();
  const remove = useDeleteAddressMutation();
  const [editing, setEditing] = useState<Address | "new">();
  const [deleting, setDeleting] = useState<Address>();
  const open = (address: Address | "new") => {
    onEditingChange?.(true);
    setEditing(address);
  };
  if (editing)
    return (
      <AddressForm
        address={editing === "new" ? undefined : editing}
        onClose={() => {
          setEditing(undefined);
          onEditingChange?.(false);
        }}
      />
    );
  if (list.isPending) return <Loader />;
  return (
    <div className="space-y-3">
      <RequestError error={list.error ?? remove.error} />
      {list.data?.length === 0 && <EmptyState>No saved addresses yet.</EmptyState>}
      <div className="space-y-1 menu:space-y-2">
        {list.data?.map((address) => {
          const text = (
            <span className="min-w-0 text-xs menu:text-sm wrap-anywhere">{address.nama}</span>
          );
          return (
            <div
              key={address._id}
              className="flex flex-col menu:flex-row items-start gap-0 menu:gap-2 rounded-xl border border-line ps-4 pe-3 py-2 has-checked:border-primary has-checked:bg-light"
            >
              {onSelect ? (
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 py-2">
                  <input
                    className="mt-1 accent-primary"
                    type="radio"
                    name="address"
                    checked={selected === address._id}
                    onChange={() => onSelect(address._id)}
                  />
                  {text}
                </label>
              ) : (
                <div className="flex min-w-0 flex-1 gap-2 py-2">
                  <MapPin className="mt-1 size-4 shrink-0 text-primary" />
                  {text}
                </div>
              )}
              <div className="flex shrink-0">
                <IconButton label="Edit address" onClick={() => open(address)}>
                  <Pencil />
                </IconButton>
                <IconButton danger label="Delete address" onClick={() => setDeleting(address)}>
                  <Trash2 />
                </IconButton>
              </div>
            </div>
          );
        })}
      </div>
      <Button variant="outline" onClick={() => open("new")}>
        <Plus />
        Add address
      </Button>
      <ConfirmDialog
        show={!!deleting}
        danger
        busy={remove.isPending}
        message={"Delete this address? " + (deleting?.nama ?? "")}
        cancel={() => setDeleting(undefined)}
        action={() => {
          if (!deleting) return;
          remove.mutate(deleting._id, {
            onSuccess: () => {
              if (selected === deleting._id) onSelect?.("");
            },
            onSettled: () => setDeleting(undefined),
          });
        }}
      />
    </div>
  );
};
