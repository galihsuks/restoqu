import type { Order } from "@/interfaces/order";

export const AddressDetails = ({ address }: { address: Order["delivery_address"] }) => {
  const rows = [
    ["Detail", address.detail],
    ["kelurahan", address.kelurahan],
    ["Kecamatan", address.kecamatan],
    ["Kabupaten", address.kabupaten],
    ["Provinsi", address.provinsi],
  ];

  return (
    <table style={{ fontSize: "13px" }}>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td className="pe-5 pb-1 text-gray-500">{label}</td>
            <td className="pb-1 text-biru">
              : <b>{value}</b>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
