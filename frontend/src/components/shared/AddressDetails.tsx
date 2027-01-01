import type { Order } from "@/interfaces/order";
import { LineItems } from "@/components/shared/CartSummaryItems";
import { Fragment } from "react";

export const OrderDetails = ({
  address,
  items,
}: {
  address: Order["delivery_address"];
  items: Order["order_items"];
}) => (
  <div className="space-y-4">
    <h3 className="text-sm menu:text-base font-semibold">Delivery address</h3>
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xs menu:text-sm">
      {[
        ["Street", address.detail],
        ["Village", address.kelurahan],
        ["District", address.kecamatan],
        ["City/regency", address.kabupaten],
        ["Province", address.provinsi],
      ].map(([label, value]) => (
        <Fragment key={label}>
          <dt className="text-muted">{label}</dt>
          <dd className="break-words">{value}</dd>
        </Fragment>
      ))}
    </dl>
    <h3 className="text-sm menu:text-base border-t border-line pt-4 font-semibold">Order items</h3>
    <LineItems items={items} />
  </div>
);
