import { useQuery, useMutation } from "@tanstack/react-query";
import { productApi } from "./productApi";
import { queryKeys } from "../queryKeys";
import { queryClient } from "@/lib/queryClient";
import type { ProductListQuery } from "@/interfaces/product";

export const useProductListQuery = (params: ProductListQuery) =>
  useQuery({ queryKey: queryKeys.list(params), queryFn: () => productApi.index(params) });

export const useProductDetailQuery = (id = "") =>
  useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => productApi.detail(id),
    enabled: !!id,
  });

// Allocate once per form. Refocusing the tab must not consume another number.
export const useProductCodeQuery = (enabled: boolean) =>
  useQuery({
    queryKey: ["newProductCode"],
    queryFn: productApi.nextCode,
    enabled,
    retry: false,
    gcTime: 0,
    staleTime: Infinity,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });

const invalidateProducts = async () => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.products }),
    queryClient.invalidateQueries({ queryKey: queryKeys.cart }),
  ]);
};

export const useSaveProductMutation = () =>
  useMutation({ mutationFn: productApi.save, onSuccess: invalidateProducts });

export const useDeleteProductMutation = () =>
  useMutation({ mutationFn: productApi.remove, onSuccess: invalidateProducts });
