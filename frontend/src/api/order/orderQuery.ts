import { useQuery, useMutation } from "@tanstack/react-query";
import { refreshAvailability } from "../cart/cartQuery";
import { orderApi } from "./orderApi";
import { queryKeys } from "../queryKeys";
import { queryClient } from "@/lib/queryClient";
const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.orders });

export const useOrderListQuery = (page: number) =>
  useQuery({ queryKey: queryKeys.orderList(page), queryFn: () => orderApi.index(page) });

export const useInvoiceQuery = (id: string) =>
  useQuery({ queryKey: queryKeys.invoice(id), queryFn: () => orderApi.invoice(id) });

export const useDeliveryFeeQuery = () =>
  useQuery({ queryKey: queryKeys.fee, queryFn: orderApi.fee });

export const useUpdateStatusMutation = () =>
  useMutation({ mutationFn: orderApi.update, onSuccess: invalidate });

export const useConfirmMutation = () =>
  useMutation({ mutationFn: orderApi.confirm, onSuccess: invalidate });

export const useCheckoutMutation = () =>
  useMutation({
    scope: { id: "cart" },
    mutationFn: orderApi.checkout,
    onError: refreshAvailability,
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      queryClient.setQueryData(queryKeys.cart, []);
      await Promise.all([
        invalidate(),
        queryClient.invalidateQueries({ queryKey: queryKeys.products }),
      ]);
    },
  });
