import { PaymentSummary } from "@/components/shared/PaymentSummary";
import type { Order } from "@/interfaces/order";
import { useState } from "react";
import { useUpdateStatusMutation } from "@/api/order/orderQuery";
import { statusArr, statusNames } from "@/constants/orderStatus";
import { ButtonLink } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { RequestError } from "@/components/ui/RequestError";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { OrderDetails } from "@/components/shared/AddressDetails";
import { ArrowRight } from "lucide-react";

export const OrderDetailModal = ({
  orderSelected,
  onClose,
  onSuccess,
}: {
  orderSelected: Order | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) => {
  const [alert, setAlert] = useState({ show: false, message: "", value: "" });
  const update = useUpdateStatusMutation();
  const handleUpdateStatus = (value: string) => {
    const status = statusArr.find((status) => status === value);
    if (!orderSelected || !status || update.isPending) return;
    update.mutate(
      { id: orderSelected._id, status },
      {
        onSuccess: (message) => {
          setAlert({ ...alert, show: false });
          onSuccess(message);
        },
        onError: () => setAlert({ ...alert, show: false }),
      },
    );
  };

  return (
    <>
      {orderSelected && (
        <Dialog
          title={"Order #" + String(orderSelected.order_number).padStart(5, "0")}
          onClose={onClose}
        >
          <RequestError error={update.error} />
          <Select
            label="Order status"
            options={statusArr.map((status, i) => ({
              value: status,
              label: statusNames[status],
              disabled: i !== statusArr.indexOf(orderSelected.status) + 1,
            }))}
            disabled={update.isPending}
            value={orderSelected.status}
            onChange={(value) => {
              const next = statusArr.find((status) => status === value);
              if (next)
                setAlert({
                  show: true,
                  message: "Change the order status to “" + statusNames[next] + "”?",
                  value: next,
                });
            }}
          />
          <OrderDetails
            items={orderSelected.order_items}
            address={orderSelected.delivery_address}
          />
          <PaymentSummary
            items={orderSelected.order_items}
            fee={orderSelected.delivery_fee}
            total={orderSelected.total_payment}
          />
          <ButtonLink to={"/invoice/" + orderSelected._id}>
            Invoice
            <ArrowRight />
          </ButtonLink>
        </Dialog>
      )}
      <ConfirmDialog
        show={alert.show}
        message={alert.message}
        busy={update.isPending}
        cancel={() => setAlert({ ...alert, show: false })}
        action={() => handleUpdateStatus(alert.value)}
      />
    </>
  );
};
