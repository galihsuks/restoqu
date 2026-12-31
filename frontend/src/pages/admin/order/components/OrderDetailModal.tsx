import type { Order } from "@/interfaces/order";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useUpdateStatusMutation } from "@/api/order/orderQuery";
import { formatCurrency } from "@/utils/currencyFormatter";
import { statusArr } from "@/constants/orderStatus";
import { RequestError } from "@/components/ui/RequestError";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { AddressDetails } from "@/components/shared/AddressDetails";
import { FaArrowRightLong, FaArrowLeftLong } from "react-icons/fa6";
import { IoChevronDown } from "react-icons/io5";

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
      {alert && (
        <ConfirmDialog
          message={alert.message}
          show={alert.show}
          cancel={() => {
            setAlert({ ...alert, show: false });
          }}
          action={() => {
            handleUpdateStatus(alert.value);
          }}
        />
      )}
      <div className={`modal-order-admin py-7 ${orderSelected ? "show px-10" : ""}`}>
        <h3 className="text-ungu">Detail Order</h3>
        <RequestError error={update.error} />
        {orderSelected && (
          <>
            <p className="text-biru mb-2">#{`0000${orderSelected.order_number}`.slice(-5)}</p>

            <div className="container-tags-admin">
              <label className="item">
                <select
                  value={orderSelected.status}
                  onChange={(e) => {
                    setAlert({
                      message: `Status order ${`#${`0000${orderSelected.order_number}`.slice(
                        -5,
                      )}`} akan diubah menjadi ${e.target.value.replace("_", " ")}?`,
                      show: true,
                      value: e.target.value,
                    });
                  }}
                >
                  {statusArr.map((c, ind_c) => (
                    <option
                      key={ind_c}
                      value={c}
                      disabled={ind_c !== statusArr.indexOf(orderSelected.status) + 1}
                    >
                      {c}
                    </option>
                  ))}
                </select>
                <span>
                  <IoChevronDown />
                </span>
              </label>
            </div>

            <h5 className={`font-semibold text-biru mt-4`}>Alamat tujuan</h5>
            <p className="text-gray-500 mb-3" style={{ fontSize: "12px" }}>
              Pengiriman akan dikirim ke
            </p>
            <AddressDetails address={orderSelected.delivery_address} />
            <h5 className={`font-semibold text-biru mt-4`}>Order Items</h5>
            <p className="text-gray-500 mb-3" style={{ fontSize: "12px" }}>
              Product yang Anda pesan
            </p>
            <table style={{ fontSize: "13px" }}>
              <tbody>
                {orderSelected.order_items.map((c, ind_c) => (
                  <tr key={ind_c}>
                    <td className="pe-5 pb-1 text-gray-500">
                      {c.name} ({c.qty})
                    </td>
                    <td className="pb-1 text-biru text-end">{formatCurrency(c.price * c.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between gap-2 items-center mt-3">
              <button
                className="btn-teks-aja"
                onClick={() => {
                  onClose();
                }}
              >
                <FaArrowLeftLong />
                <p>Close</p>
              </button>
              <Link to={`/invoice/${orderSelected._id}`} className="btn-teks-aja">
                <p>Invoice</p>
                <FaArrowRightLong />
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
};
