import { ImageField } from "@/components/shared/ImageField";
import { imageUrl } from "@/utils/envReader";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pencil, Trash2, Plus, Save } from "lucide-react";
import { useCatalogMutations, useCatalogQuery } from "@/api/catalog/catalogQuery";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Loader } from "@/components/ui/Loader";
import { RequestError } from "@/components/ui/RequestError";
import { usePageTitle } from "@/hooks/usePageTitle";
import type { CatalogItem, CatalogKind } from "@/interfaces/catalog";

const schema = z.object({ name: z.string().trim().min(1, "Enter a name.").max(255) });

export const AdminCatalogPage = ({ kind }: { kind: CatalogKind }) => {
  const title = kind === "categories" ? "Categories" : "Tags";
  const label = kind === "categories" ? "category" : "tag";
  usePageTitle(title);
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
      <ConfirmDialog
        show={!!deleting}
        message={"Delete " + label + " “" + deleting?.name + "”?"}
        cancel={() => {
          if (!busy) setDeleting(null);
        }}
        action={confirmDelete}
      />
      <h1 className="text-biru">{title}</h1>
      <p className="text-gray-500">Manage product {kind}</p>
      <hr className="my-4" />
      <form className="flex flex-wrap items-end gap-3 mb-4" onSubmit={submit}>
        <div className="formulir flex-1">
          <label htmlFor="catalog-name">
            {editing ? "Edit" : "New"} {label}
          </label>
          <input
            id="catalog-name"
            type="text"
            maxLength={255}
            required
            disabled={busy}
            {...register("name")}
          />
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
        <button
          className="btn-coklat disabled:opacity-50"
          disabled={busy || !list.data}
          type="submit"
        >
          {editing ? <Save size={16} /> : <Plus size={16} />}
          <p>{editing ? "Save" : "Add"}</p>
        </button>
        {editing && (
          <button
            className="btn-outline-coklat"
            type="button"
            disabled={busy}
            onClick={() => edit(null)}
          >
            Cancel
          </button>
        )}
      </form>
      {errors.name && (
        <p role="alert" className="message mb-3">
          {errors.name.message}
        </p>
      )}
      <RequestError error={list.error ?? save.error ?? remove.error} />
      {message && (
        <p role="status" className="bg-green-100 text-sm text-green-700 py-3 px-5 rounded-lg mb-3">
          {message}
        </p>
      )}
      {list.isPending ? (
        <Loader />
      ) : list.data?.length === 0 ? (
        <p className="text-gray-500">
          No {kind} yet. Add your first {label} above.
        </p>
      ) : (
        list.data && (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <table className="table-admin">
              <thead>
                <tr>
                  <th>No</th>
                  {kind === "categories" && <th>Image</th>}
                  <th>Name</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {list.data.map((item, index) => (
                  <tr key={item._id}>
                    <td>{index + 1}</td>
                    {kind === "categories" && (
                      <td>
                        {item.image_url ? (
                          <img src={imageUrl(item.image_url)} alt={item.name} className="h-12" />
                        ) : (
                          <span className="text-gray-500 text-sm">No image</span>
                        )}
                      </td>
                    )}
                    <td className="break-all">{item.name}</td>
                    <td>
                      <div className="flex">
                        <button
                          type="button"
                          disabled={busy}
                          className="btn"
                          aria-label={"Edit " + item.name}
                          onClick={() => edit(item)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          className="btn"
                          aria-label={"Delete " + item.name}
                          onClick={() => {
                            clearFeedback();
                            setDeleting(item);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </>
  );
};
