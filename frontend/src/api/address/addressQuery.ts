import { useQuery, useMutation } from "@tanstack/react-query";
import { addressApi } from "./addressApi";
import { queryKeys } from "../queryKeys";
import { queryClient } from "@/lib/queryClient";
const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.addresses });

export const useAddressesQuery = () =>
  useQuery({ queryKey: queryKeys.addresses, queryFn: addressApi.index });

export const useSaveAddressMutation = () =>
  useMutation({ mutationFn: addressApi.save, onSuccess: invalidate });

export const useDeleteAddressMutation = () =>
  useMutation({ mutationFn: addressApi.remove, onSuccess: invalidate });
