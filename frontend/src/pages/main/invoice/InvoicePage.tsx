import { usePageMeta } from "@/hooks/usePageMeta";
import { formatDate, formatDateInv } from "@/utils/dateFormatter";
import { PaymentSummary } from "@/components/shared/PaymentSummary";
import { useParams } from "react-router-dom";
import { errorMessage } from "@/api/apiError";
import { useAuthStore } from "@/store/authStore";
import { useConfirmMutation, useInvoiceQuery } from "@/api/order/orderQuery";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Section, Heading, Panel } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { OrderStatusBadge } from "@/components/ui/OrderStatusBadge";
import { OrderDetails } from "@/components/shared/AddressDetails";
import { Loader } from "@/components/ui/Loader";

export const InvoicePage = () => {
  usePageMeta({ title: "Invoice" });
  const { order_id = "" } = useParams();
  const userRole = useAuthStore((state) => state.session?.user.role);
  const query = useInvoiceQuery(order_id);
  const invoice = query.data;
  const error = errorMessage(query.error);
  const confirm = useConfirmMutation();
  const confirmPayment = () => confirm.mutate(order_id);

  return (
    <>
      <Hero title="Invoice" image="invoice" />
      <Section>
        <RequestError error={error} />
        {query.isPending && <Loader />}
        {invoice && (
          <>
            <p className="text-sm menu:text-base text-center mb-1">
              {String(invoice.order.order_number).padStart(5, "0")}/INV/RESTOQU/
              {formatDateInv(invoice.createdAt)}
            </p>
            <p className="text-xs menu:text-sm text-center text-sm text-muted">
              Issued {formatDate(invoice.createdAt).date} at {formatDate(invoice.createdAt).time}
            </p>
            <div className="grid items-start gap-6 menu:grid-cols-2">
              <Panel>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Heading>Payment</Heading>
                  <OrderStatusBadge order={invoice.order} />
                </div>
                <PaymentSummary
                  items={invoice.order.order_items}
                  subtotal={invoice.sub_total}
                  fee={invoice.delivery_fee}
                  total={invoice.total}
                  totalLabel="Invoice total"
                />
                <div>
                  <p className="text-xs menu:text-sm text-muted">Virtual account number</p>
                  <p className="text-lg menu:text-xl font-semibold">0001234567</p>
                </div>
                <p className="text-xs menu:text-sm text-muted">
                  After payment, send your receipt to{" "}
                  <a className="text-primary underline" href="https://wa.me/+6212345678s">
                    customer support on WhatsApp
                  </a>
                  .
                </p>
                <RequestError error={confirm.error} />
                {invoice.payment_status === "waiting_payment" &&
                  (invoice.order.payment_submitted_at ? (
                    <Notice tone="info">Your payment is awaiting verification.</Notice>
                  ) : (
                    userRole === "user" && (
                      <Button disabled={confirm.isPending} onClick={confirmPayment}>
                        I’ve paid
                      </Button>
                    )
                  ))}
              </Panel>
              <Panel>
                <OrderDetails
                  address={invoice.delivery_address}
                  items={invoice.order.order_items}
                />
              </Panel>
            </div>
          </>
        )}
      </Section>
    </>
  );
};
