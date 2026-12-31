import { useQuery, useMutation } from "@tanstack/react-query";
import { catalogApi } from "./catalogApi";
import { queryKeys } from "../queryKeys";
import { queryClient } from "@/lib/queryClient";
import type { CatalogInput, CatalogKind } from "@/interfaces/catalog";

export const useCatalogQuery = (kind: CatalogKind) =>
  useQuery({
    queryKey: queryKeys.labels(kind),
    queryFn: () => catalogApi.list(kind),
    staleTime: 0,
  });

export const useCatalogMutations = (kind: CatalogKind) => {
  const invalidate = async () => {
    await Promise.all(
      [queryKeys.labels(kind), queryKeys.products, queryKeys.cart].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
  };
  const save = useMutation({
    mutationFn: (input: CatalogInput) => catalogApi.save(kind, input),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => catalogApi.remove(kind, id),
    onSuccess: invalidate,
  });
  return { save, remove };
};
