import type { Address, Region } from "@/interfaces/address";
import { RegionSelector } from "./RegionSelector";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSaveAddressMutation } from "@/api/address/addressQuery";
import { useRegionQuery } from "@/api/region/regionQuery";
import { addressSchema } from "@/schemas/addressSchema";
import { RequestError } from "@/components/ui/RequestError";
import { FaChevronLeft } from "react-icons/fa6";

export const AddressForm = ({ address, onClose }: { address?: Address; onClose: () => void }) => {
  const editing = !!address;
  const save = useSaveAddressMutation();
  const {
    register,
    watch,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      provinsi: address?.provinsi ?? "",
      kabupaten: address?.kabupaten ?? "",
      kecamatan: address?.kecamatan ?? "",
      kelurahan: address?.kelurahan ?? "",
      kodepos: address?.nama.slice(-5) ?? "",
      detail: address?.detail ?? "",
    },
  });
  const [province, regency, district, village] = watch([
    "provinsi",
    "kabupaten",
    "kecamatan",
    "kelurahan",
  ]);
  const provinces = useRegionQuery("provinces", "", !editing);
  const regencies = useRegionQuery("regencies", province, !editing);
  const districts = useRegionQuery("districts", regency, !editing);
  const villages = useRegionQuery("villages", district, !editing);
  const resetChildren = (...keys: ("kabupaten" | "kecamatan" | "kelurahan" | "kodepos")[]) => {
    if (!editing) keys.forEach((key) => setValue(key, ""));
  };
  const onSubmit = handleSubmit((values) => {
    const name = (code: string, options?: Region[]) =>
      editing ? code : options?.find((item) => item.code === code)?.name;
    const provinsi = name(values.provinsi, provinces.data);
    const kabupaten = name(values.kabupaten, regencies.data);
    const kecamatan = name(values.kecamatan, districts.data);
    const kelurahan = name(values.kelurahan, villages.data);
    if (!provinsi || !kabupaten || !kecamatan || !kelurahan) return;
    const detail = values.detail;
    const nama =
      detail + " " + [kelurahan, kecamatan, kabupaten, provinsi].join(", ") + " " + values.kodepos;
    save.mutate(
      { id: address?._id, body: { nama, provinsi, kabupaten, kecamatan, kelurahan, detail } },
      { onSuccess: onClose },
    );
  });
  const error =
    save.error ?? provinces.error ?? regencies.error ?? districts.error ?? villages.error;

  return (
    <form onSubmit={onSubmit}>
      <RequestError error={error} />
      {Object.values(errors)[0]?.message && <p role="alert">{Object.values(errors)[0]?.message}</p>}
      <div className="flex gap-4 mb-3">
        <RegionSelector
          label="Provinsi"
          editing={editing}
          options={provinces.data}
          loading={provinces.isFetching}
          field={register("provinsi", {
            onChange: () => resetChildren("kabupaten", "kecamatan", "kelurahan", "kodepos"),
          })}
        />
        <RegionSelector
          label="Kabupaten"
          editing={editing}
          options={regencies.data}
          loading={regencies.isFetching}
          field={register("kabupaten", {
            onChange: () => resetChildren("kecamatan", "kelurahan", "kodepos"),
          })}
        />
      </div>
      <div className="flex gap-4 mb-3">
        <RegionSelector
          label="Kecamatan"
          editing={editing}
          options={districts.data}
          loading={districts.isFetching}
          field={register("kecamatan", { onChange: () => resetChildren("kelurahan", "kodepos") })}
        />
        <RegionSelector
          label="Kelurahan"
          editing={editing}
          options={villages.data}
          loading={villages.isFetching}
          field={register("kelurahan", {
            onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
              if (!editing)
                setValue(
                  "kodepos",
                  villages.data?.find((v) => v.code === e.target.value)?.postal_code ?? "",
                );
            },
          })}
        />
      </div>
      <div className="flex gap-4 mb-3">
        {(editing || village) && (
          <div className="formulir" style={{ flex: 1 }}>
            <label>Kodepos</label>
            <input required placeholder="12345" pattern="[0-9]{5}" {...register("kodepos")} />
          </div>
        )}
        <div className="formulir" style={{ flex: 1 }}>
          <label>Detail</label>
          <input required placeholder="Nama Jalan, Nomor rumah, RT-RW" {...register("detail")} />
        </div>
      </div>
      <div className="flex gap-1">
        <button
          type="button"
          className="btn-biru"
          style={{ fontSize: "14px" }}
          onClick={() => {
            onClose();
          }}
        >
          <FaChevronLeft />
          <p>Batal</p>
        </button>
        <button
          type="submit"
          disabled={save.isPending}
          className="btn-outline-coklat"
          style={{ fontSize: "14px" }}
        >
          Simpan
        </button>
      </div>
    </form>
  );
};
