import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Pencil, Trash2, Plus, Save } from "lucide-react";
import { useCatalogMutations, useCatalogQuery } from "@/api/catalog/catalogQuery";
import { usePageMeta } from "@/hooks/usePageMeta";
import { type CatalogItem, type CatalogKind } from "@/interfaces/catalog";
import { Button, IconButton } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Notice, EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Panel, AdminHeading } from "@/components/ui/Section";
import { AdminTable } from "@/components/ui/AdminTable";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ImageField } from "@/components/shared/ImageField";
import { Thumbnail } from "@/components/ui/Thumbnail";
import { Loader } from "@/components/ui/Loader";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({ name: z.string().trim().min(1, "Enter a name.").max(255) });

export const AdminCatalogPage = ({ kind }: { kind: CatalogKind }) => {
  const title = kind === "categories" ? "Categories" : "Tags";
  const label = kind === "categories" ? "category" : "tag";
  usePageMeta({ title: title });
  const list = useCatalogQuery(kind);
  const { save, remove } = useCatalogMutations(kind);
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const [deleting, setDeleting] = useState<CatalogItem | null>(null);
  const [image, setImage] = useState<File | string>();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { name: "" } });
  const busy = save.isPending || remove.isPending;
  const clearFeedback = () => {
    setMessage("");
    save.reset();
    remove.reset();
  };
  const edit = (item: CatalogItem | null) => {
    clearFeedback();
    setImage(undefined);
    setEditing(item);
    reset({ name: item?.name ?? "" });
    setFocus("name");
  };
  const submit = handleSubmit(({ name }) => {
    if (busy) return;
    clearFeedback();
    if (
      list.data?.some(
        (item) =>
          item._id !== editing?._id &&
          item.name.localeCompare(name, "en", { sensitivity: "accent" }) === 0,
      )
    ) {
      setError("name", { message: "This name is already in use." });
      return;
    }
    save.mutate(
      { name, id: editing?._id, image },
      {
        onSuccess: (message) => {
          setMessage(message);
          setImage(undefined);
          setEditing(null);
          reset({ name: "" });
        },
      },
    );
  });
  const confirmDelete = () => {
    if (!deleting || busy) return;
    remove.mutate(deleting._id, {
      onSuccess: (message) => {
        setMessage(message);
        if (editing?._id === deleting._id) {
          setImage(undefined);
          setEditing(null);
          reset({ name: "" });
        }
      },
      onSettled: () => setDeleting(null),
    });
  };

  return (
    <>
      <AdminHeading title={title} subtitle={"Manage product " + kind + "."} />
      <ConfirmDialog
        danger
        busy={busy}
        show={!!deleting}
        message={"Delete " + label + " “" + deleting?.name + "”?"}
        cancel={() => setDeleting(null)}
        action={confirmDelete}
      />
      <Panel>
        <form className="flex flex-wrap items-end gap-4" onSubmit={submit}>
          <div className="min-w-44 flex-1">
            <Field label={(editing ? "Edit" : "New") + " " + label}>
              <Input type="text" required maxLength={255} disabled={busy} {...register("name")} />
            </Field>
          </div>
          {kind === "categories" && (
            <ImageField
              compact
              key={editing?._id ?? "new"}
              current={editing?.image_url}
              image={image}
              disabled={busy}
              onChange={setImage}
            />
          )}
          <Button type="submit" disabled={busy || !list.data}>
            {editing ? <Save /> : <Plus />}
            {editing ? "Save" : "Add"}
          </Button>
          {editing && (
            <Button variant="plain" disabled={busy} onClick={() => edit(null)}>
              Cancel
            </Button>
          )}
        </form>
        <Notice>{errors.name?.message}</Notice>
      </Panel>
      <RequestError error={list.error ?? save.error ?? remove.error} />
      <Notice tone="success">{message}</Notice>
      {list.isPending ? (
        <Loader />
      ) : list.data?.length ? (
        <AdminTable
          columns={["No.", ...(kind === "categories" ? ["Image"] : []), "Name", "Actions"]}
        >
          {list.data.map((item, index) => (
            <tr key={item._id}>
              <td>{index + 1}</td>
              {kind === "categories" && (
                <td>
                  <Thumbnail file={item.image_url} name={item.name} />
                </td>
              )}
              <td className="break-words">{item.name}</td>
              <td>
                <div className="flex">
                  <IconButton
                    label={"Edit " + item.name}
                    disabled={busy}
                    onClick={() => edit(item)}
                  >
                    <Pencil />
                  </IconButton>
                  <IconButton
                    danger
                    label={"Delete " + item.name}
                    disabled={busy}
                    onClick={() => {
                      clearFeedback();
                      setDeleting(item);
                    }}
                  >
                    <Trash2 />
                  </IconButton>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        !list.error && (
          <EmptyState>
            No {kind} yet. Add your first {label} above.
          </EmptyState>
        )
      )}
    </>
  );
};
