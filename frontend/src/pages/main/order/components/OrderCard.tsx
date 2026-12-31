import type { Order } from "@/interfaces/order";
import { useState } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "@/utils/dateFormatter";
import { formatCurrency } from "@/utils/currencyFormatter";
import { generateColorStatus } from "@/constants/orderStatus";
import { AddressDetails } from "@/components/shared/AddressDetails";
import { FaChevronRight } from "react-icons/fa6";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";
import { GoDotFill } from "react-icons/go";

export const OrderCard = ({ order, first }: { order: Order; first: boolean }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`item ${!first ? "no-first pt-5 mt-5" : ""}`}>
      <div className="flex justify-between gap-5 items-center" style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "0",
            left: 0,
            bottom: 0,
          }}
          className="bg-red-500 flex justify-center"
        >
          <div className="arrow-expand" onClick={() => setExpanded(!expanded)}>
            <p>{expanded ? "Hide detail" : "Show detail"}</p>
            {expanded ? <IoChevronUp /> : <IoChevronDown />}
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center gap-2 text-gray-500" style={{ fontSize: "12px" }}>
            <p>{formatDate(order.createdAt).date}</p>
            <GoDotFill />
            <p>{formatDate(order.createdAt).time}</p>
          </div>
          <h3
            className="text-biru mb-1"
            style={{
              fontFamily: '"Poppins", sans-serif',
              fontWeight: 600,
            }}
          >
            {formatCurrency(order.total_payment)}
          </h3>
          <p style={{ fontSize: "12px" }} className="text-ungu">
            #{`0000${order.order_number}`.slice(-5)}
          </p>
        </div>
        <div style={{ height: "100%" }} className="flex flex-col items-end">
          <div className={`status ${generateColorStatus(order.status)}`}>
            {order.status.replace("_", " ")}
          </div>
          <Link to={`/invoice/${order._id}`} className="btn-teks-aja">
            <p>Invoice</p>
            <FaChevronRight />
          </Link>
        </div>
      </div>
      <div
        className={`container-expand ${expanded ? "py-3" : ""} gap-3 ${expanded ? "expand" : ""}`}
      >
        <div style={{ flex: 1 }}>
          <h5 className={`font-semibold text-biru`}>Alamat tujuan</h5>
          <p className="text-gray-500 mb-3" style={{ fontSize: "12px" }}>
            Pengiriman akan dikirim ke
          </p>
          <AddressDetails address={order.delivery_address} />
        </div>
        <div style={{ flex: 1 }}>
          <h5 className={`font-semibold text-biru`}>Order Items</h5>
          <p className="text-gray-500 mb-3" style={{ fontSize: "12px" }}>
            Product yang Anda pesan
          </p>
          <table style={{ fontSize: "13px" }}>
            <tbody>
              {order.order_items.map((c, ind_c) => (
                <tr key={ind_c}>
                  <td className="pe-5 pb-1 text-gray-500">
                    {c.name} ({c.qty})
                  </td>
                  <td className="pb-1 text-biru">{formatCurrency(c.price * c.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
