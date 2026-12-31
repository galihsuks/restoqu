import { useParams } from "react-router-dom";
import { useConfirmMutation, useInvoiceQuery } from "@/api/order/orderQuery";
import { useAuthStore } from "@/store/authStore";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatDate, formatDateInv } from "@/utils/dateFormatter";
import { formatCurrency } from "@/utils/currencyFormatter";
import { generateColorStatus } from "@/constants/orderStatus";
import { errorMessage } from "@/api/apiError";
import { RequestError } from "@/components/ui/RequestError";
import { AddressDetails } from "@/components/shared/AddressDetails";
import { MdOutlinePayments } from "react-icons/md";
import { GoDotFill } from "react-icons/go";

export const InvoicePage = () => {
  usePageTitle("Invoice");
  const { order_id = "" } = useParams();
  const userRole = useAuthStore((state) => state.session?.user.role);
  const query = useInvoiceQuery(order_id);
  const invoice = query.data;
  const error = errorMessage(query.error);
  const confirm = useConfirmMutation();
  const confirmPayment = () => confirm.mutate(order_id);

  return (
    <>
      <div className="page-header" style={{ minHeight: "200px" }}>
        <div className="content" style={{ minHeight: "200px" }}>
          <div>
            <h1 className="text-white">Invoice</h1>
            {invoice && (
              <p className="text-white font-semibold">
                #{`0000${invoice.order.order_number}`.slice(-5)}
              </p>
            )}
          </div>
        </div>
        <img
          style={{ minHeight: "200px" }}
          src="https://images.unsplash.com/photo-1623334044303-241021148842?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt=""
        />
      </div>
      {invoice ? (
        <>
          <div className="konten">
            <div className="container mx-auto py-7">
              <p className="text-center" style={{ fontSize: "13px" }}>
                {`0000${invoice.order.order_number}`.slice(-5)}
                /INV/RESTOQU/
                {formatDateInv(invoice.createdAt)}
              </p>
              <hr className="my-3" />
              <div className="container-invoice">
                <div style={{ flex: 1 }}>
                  <p className="text-gray-500" style={{ fontSize: "12px" }}>
                    Dibuat pada
                  </p>
                  <div className="mb-3 flex items-center gap-2">
                    <p>{formatDate(invoice.createdAt).date}</p>
                    <GoDotFill />
                    <p>{formatDate(invoice.createdAt).time}</p>
                  </div>
                  <div className="flex w-full mb-3">
                    <div style={{ flex: 1 }}>
                      <p
                        className="text-gray-500"
                        style={{
                          fontSize: "12px",
                        }}
                      >
                        Total tagihan
                      </p>
                      <h3
                        style={{
                          fontFamily: '"Poppins", sans-serif',
                          fontWeight: 600,
                        }}
                      >
                        {formatCurrency(invoice.total)}
                      </h3>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p
                        className="text-gray-500 mb-1"
                        style={{
                          fontSize: "12px",
                        }}
                      >
                        Status pembayaran
                      </p>
                      <div
                        className={`font-semibold px-3 py-1 ${generateColorStatus(
                          invoice.order.status,
                        )}`}
                        style={{
                          width: "fit-content",
                          borderRadius: "3em",
                          fontSize: "14px",
                        }}
                      >
                        {invoice.order.status.replace("_", " ")}
                      </div>
                    </div>
                  </div>
                  <p
                    className="text-gray-500"
                    style={{
                      fontSize: "12px",
                    }}
                  >
                    Nomor Virtual Account
                  </p>
                  <h3
                    style={{
                      fontFamily: '"Poppins", sans-serif',
                      fontWeight: 600,
                    }}
                  >
                    0001234567
                  </h3>
                  <p style={{ fontSize: "12px" }} className="text-gray-400">
                    *Lakukan pembayaran dan kirimkan bukti pembayaran melalui WhatsApp{" "}
                    <a href="https://wa.me/+6212345678s" style={{ color: "var(--ungu)" }}>
                      Customer Service kami
                    </a>
                  </p>
                  <RequestError error={confirm.error} />
                  {invoice.order.payment_submitted_at &&
                    invoice.payment_status === "waiting_payment" && (
                      <p>Payment is awaiting verification.</p>
                    )}
                  {userRole === "user" &&
                    !invoice.order.payment_submitted_at &&
                    invoice.payment_status === "waiting_payment" && (
                      <button
                        disabled={confirm.isPending}
                        className="btn-outline-coklat mt-5"
                        onClick={() => {
                          confirmPayment();
                        }}
                      >
                        <p>Saya sudah bayar</p>
                        <MdOutlinePayments />
                      </button>
                    )}
                </div>
                <div style={{ flex: 1 }}>
                  <h5 className={`font-semibold text-biru`}>Alamat tujuan</h5>
                  <p className="text-gray-500 mb-2" style={{ fontSize: "12px" }}>
                    Pengiriman akan dikirim ke
                  </p>
                  <AddressDetails address={invoice.delivery_address} />
                  <hr className="mt-3 mb-4" />
                  <h5 className={`font-semibold text-biru`}>Order Items</h5>
                  <p className="text-gray-500 mb-2" style={{ fontSize: "12px" }}>
                    Product yang Anda pesan
                  </p>
                  <table style={{ fontSize: "13px" }}>
                    <tbody>
                      {invoice.order.order_items.map((c, ind_c) => (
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
          </div>
        </>
      ) : (
        <>
          <div style={{ flex: 1 }} className="flex justify-center items-center">
            {error ? (
              <>
                <p>{error}</p>
              </>
            ) : (
              <p>Loading ...</p>
            )}
          </div>
        </>
      )}
    </>
  );
};
