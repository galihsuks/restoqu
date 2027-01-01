import type { Product } from "@/interfaces/product";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Plus, Save, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { type CatalogLabels } from "@/interfaces/catalog";
import { useSaveProductMutation } from "@/api/product/productQuery";
import { errorMessage } from "@/api/apiError";
import { productSchema } from "@/schemas/productSchema";
import { Button, ButtonLink, IconButton } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { CatalogSelect } from "./CatalogSelect";
import { Notice } from "@/components/ui/Notice";
import { ImageField } from "@/components/shared/ImageField";
import { zodResolver } from "@hookform/resolvers/zod";

export const ProductForm = ({
  product,
  labels,
  initialCode,
}: {
  initialCode: string;
  product?: Product;
  labels: CatalogLabels;
}) => {
  const navigate = useNavigate();
  const save = useSaveProductMutation();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, dirtyFields },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      code: initialCode,
      name: product?.name ?? "",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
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
    errors.code?.message ||
    errors.name?.message ||
    errors.price?.message ||
    errors.stock?.message ||
    errors.category?.message ||
    errors.description?.message ||
    (errors.tags ? "Invalid tags" : "");
  const onSubmit = handleSubmit((values) => {
    if (stale || !labels.categories.length || save.isPending) return;
    save.mutate(
      { values, id: product?._id, image, updateStock: !product || !!dirtyFields.stock },
      { onSuccess: (message) => navigate("/admin/product", { state: { message } }) },
    );
  });

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      {stale && (
        <Notice tone="warning">
          Select an available category and remove any unavailable tags.
        </Notice>
      )}
      <Notice>{error}</Notice>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="min-w-0 space-y-5">
          <Field label="Product code">
            <Input
              required
              maxLength={16}
              className="uppercase"
              placeholder="PRD-00001"
              {...register("code")}
            />
          </Field>
          <Field label="Name">
            <Input required {...register("name")} />
          </Field>
          <Field label="Price (IDR)">
            <Input required type="number" min={0} {...register("price", { valueAsNumber: true })} />
          </Field>
          <Field label="Stock">
            <Input
              required
              type="number"
              min={0}
              step={1}
              {...register("stock", { valueAsNumber: true })}
            />
          </Field>
          <Field label="Description">
            <Textarea rows={3} required {...register("description")} />
          </Field>
          {!labels.categories.length && (
            <Notice tone="warning">
              <Link className="underline" to="/admin/category">
                Add a category
              </Link>{" "}
              before saving.
            </Notice>
          )}
          <CatalogSelect
            kind="categories"
            label="Category"
            names={labels.categories}
            value={category}
            onChange={(name) => setValue("category", name, { shouldValidate: true })}
          />
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Tags</legend>
            {!labels.tags.length && (
              <Notice tone="info">
                <Link className="underline" to="/admin/tag">
                  Add a tag
                </Link>{" "}
                or save without tags.
              </Notice>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {tags.map((tag, index) => (
                <div className="flex max-w-full items-center" key={index}>
                  <CatalogSelect
                    kind="tags"
                    label={"Tag " + (index + 1)}
                    names={labels.tags}
                    value={tag}
                    taken={tags}
                    onChange={(name) =>
                      setValue(
                        "tags",
                        tags.map((current, i) => (index === i ? name : current)),
                        { shouldValidate: true },
                      )
                    }
                  />
                  <IconButton
                    danger
                    label={"Remove " + tag}
                    onClick={() =>
                      setValue(
                        "tags",
                        tags.filter((_, i) => i !== index),
                        { shouldValidate: true },
                      )
                    }
                  >
                    <X />
                  </IconButton>
                </div>
              ))}
              {nextTag && tags.length < 30 && (
                <Button
                  variant="outline"
                  onClick={() => setValue("tags", [...tags, nextTag], { shouldValidate: true })}
                >
                  <Plus />
                  Add tag
                </Button>
              )}
            </div>
          </fieldset>
        </div>
        <ImageField
          current={product?.image_url}
          image={image}
          disabled={save.isPending}
          onChange={setImage}
        />
      </div>
      <div className="flex justify-end gap-2">
        <ButtonLink to="/admin/product" variant="plain">
          Cancel
        </ButtonLink>
        <Button disabled={save.isPending || !labels.categories.length || stale} type="submit">
          <Save />
          Save product
        </Button>
      </div>
    </form>
  );
};
