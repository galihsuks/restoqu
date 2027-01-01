import { Notice } from "@/components/ui/Notice";
import { useForm } from "react-hook-form";
import { type Address, type Region } from "@/interfaces/address";
import { useSaveAddressMutation } from "@/api/address/addressQuery";
import { useRegionQuery } from "@/api/region/regionQuery";
import { addressSchema } from "@/schemas/addressSchema";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { RequestError } from "@/components/ui/RequestError";
import { RegionSelector } from "@/pages/main/checkout/components/RegionSelector";
import { zodResolver } from "@hookform/resolvers/zod";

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
    keys.forEach((key) => setValue(key, ""));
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
      <Notice>{Object.values(errors)[0]?.message}</Notice>
      <div className="grid gap-3 menu:gap-4 sm:grid-cols-2 mb-4">
        <RegionSelector
          label="Province"
          editing={editing}
          options={provinces.data}
          loading={provinces.isFetching}
          level="provinces"
          parentCode={""}
          value={province}
          onChange={(code) => {
            setValue("provinsi", code, { shouldValidate: true });
            if (!editing) resetChildren("kabupaten", "kecamatan", "kelurahan", "kodepos");
          }}
        />
        <RegionSelector
          label="City or regency"
          editing={editing}
          options={regencies.data}
          loading={regencies.isFetching}
          level="regencies"
          parentCode={province}
          value={regency}
          onChange={(code) => {
            setValue("kabupaten", code, { shouldValidate: true });
            if (!editing) resetChildren("kecamatan", "kelurahan", "kodepos");
          }}
        />
      </div>
      <div className="grid gap-3 menu:gap-4 sm:grid-cols-2 mb-4">
        <RegionSelector
          label="District"
          editing={editing}
          options={districts.data}
          loading={districts.isFetching}
          level="districts"
          parentCode={regency}
          value={district}
          onChange={(code) => {
            setValue("kecamatan", code, { shouldValidate: true });
            if (!editing) resetChildren("kelurahan", "kodepos");
          }}
        />
        <RegionSelector
          label="Village"
          editing={editing}
          options={villages.data}
          loading={villages.isFetching}
          level="villages"
          parentCode={district}
          value={village}
          onChange={(code) => {
            setValue("kelurahan", code, { shouldValidate: true });
            if (!editing)
              setValue("kodepos", villages.data?.find((v) => v.code === code)?.postal_code ?? "");
          }}
        />
      </div>
      <div className="mb-5 grid gap-3 menu:gap-4">
        {(editing || village) && (
          <Field label="Postal code">
            <Input required placeholder="12345" pattern="[0-9]{5}" {...register("kodepos")} />
          </Field>
        )}
        <Field label="Street address">
          <Input
            required
            placeholder="Street, house number, neighborhood"
            {...register("detail")}
          />
        </Field>
      </div>
      <div className="flex gap-2">
        <Button variant="plain" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          Save address
        </Button>
      </div>
    </form>
  );
};
