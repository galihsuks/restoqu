import type { Product } from "@/interfaces/product";
import type { CatalogLabels } from "@/interfaces/catalog";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSaveProductMutation } from "@/api/product/productQuery";
import { ImageField } from "@/components/shared/ImageField";
import { errorMessage } from "@/api/apiError";
import { productSchema } from "@/schemas/productSchema";
import { FaPlus } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";

import { MdSaveAlt } from "react-icons/md";

export const ProductForm = ({ product, labels }: { product?: Product; labels: CatalogLabels }) => {
  const navigate = useNavigate();
  const save = useSaveProductMutation();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      price: product?.price ?? 0,
      description: product?.description ?? "",
      category: product?.category?.name ?? labels.categories[0] ?? "",
      tags: product?.tags.map((tag) => tag.name) ?? [],
    },
  });
  const tags = watch("tags");
  const category = watch("category");
  const nextTag = labels.tags.find((name) => !tags.includes(name));
  const stale =
    (!!category && !labels.categories.includes(category)) ||
    tags.some((name) => !labels.tags.includes(name));
  const [image, setImage] = useState<File | string>();
  const error =
    errorMessage(save.error) ||
    errors.name?.message ||
    errors.price?.message ||
    errors.category?.message ||
    errors.description?.message ||
    (errors.tags ? "Invalid tags" : "");
  const onSubmit = handleSubmit((values) => {
    if (stale || !labels.categories.length || save.isPending) return;
    save.mutate(
      { values, id: product?._id, image },
      { onSuccess: (message) => navigate("/admin/product", { state: { message } }) },
    );
  });

  return (
    <form onSubmit={onSubmit}>
      {stale && (
        <p role="alert" className="message mb-3">
          The catalog has changed. Select an available category and remove unavailable tags.
        </p>
      )}
      {error && (
        <div className="bg-red-100 text-sm text-red-700 py-3 px-5 rounded-lg mb-3">{error}</div>
      )}
      <div className="flex gap-5">
        <div style={{ flex: 1 }}>
          <div className="formulir mb-4">
            <label>Name</label>
            <input type="text" required {...register("name")} />
          </div>
          <div className="formulir mb-4">
            <label>Price</label>
            <input type="number" required {...register("price", { valueAsNumber: true })} />
          </div>
          <div className="formulir mb-4">
            <label>Description</label>
            <textarea required rows={1} {...register("description")}></textarea>
          </div>
          <div className="formulir mb-4">
            <label>Category</label>
            {!labels.categories.length && (
              <p className="text-sm text-gray-500">
                No categories available.{" "}
                <Link className="underline" to="/admin/category">
                  Add a category
                </Link>{" "}
                before saving.
              </p>
            )}
            <select
              required
              disabled={!labels.categories.length}
              {...register("category")}
              value={category}
            >
              {!labels.categories.includes(category) && <option value="">Select a category</option>}
              {labels.categories.map((c, ind_c) => (
                <option key={ind_c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <p
            className="text-ungu mb-2"
            style={{
              fontSize: "12px",
              fontWeight: 500,
            }}
          >
            Tags
          </p>

          {!labels.tags.length && (
            <p className="text-sm text-gray-500">
              No tags available.{" "}
              <Link className="underline" to="/admin/tag">
                Add a tag
              </Link>{" "}
              or save without tags.
            </p>
          )}
          <div className="container-tags-admin">
            {tags.map((tag, index) => (
              <div className="item" key={index}>
                <select
                  aria-label={"Tag " + (index + 1)}
                  value={tag}
                  onChange={(e) =>
                    setValue(
                      "tags",
                      tags.map((current, i) => (index === i ? e.target.value : current)),
                      { shouldValidate: true },
                    )
                  }
                >
                  {!labels.tags.includes(tag) && (
                    <option value={tag} disabled>
                      Unavailable
                    </option>
                  )}
                  {labels.tags.map((name) => (
                    <option key={name} value={name} disabled={tag !== name && tags.includes(name)}>
                      {name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label={"Remove " + tag}
                  onClick={() =>
                    setValue(
                      "tags",
                      tags.filter((_, i) => i !== index),
                      { shouldValidate: true },
                    )
                  }
                >
                  <IoClose />
                </button>
              </div>
            ))}
            {nextTag && tags.length < 30 && (
              <button
                type="button"
                className="btn-tambah"
                aria-label="Add tag"
                onClick={() => setValue("tags", [...tags, nextTag], { shouldValidate: true })}
              >
                <FaPlus />
              </button>
            )}
          </div>
        </div>
        <div style={{ width: "250px" }}>
          <ImageField
            current={product?.image_url}
            image={image}
            disabled={save.isPending}
            onChange={setImage}
          />
        </div>
      </div>
      <div className="flex justify-center items-center">
        <button
          type="submit"
          disabled={save.isPending || !labels.categories.length || stale}
          className="btn-coklat mt-5 disabled:opacity-50"
          style={{ width: "300px" }}
        >
          <p>Save</p>
          <MdSaveAlt />
        </button>
      </div>
    </form>
  );
};
