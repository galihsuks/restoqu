import type { UseFormRegisterReturn } from "react-hook-form";
import type { Region } from "@/interfaces/address";

export const RegionSelector = ({
  label,
  field,
  editing,
  loading,
  options = [],
}: {
  label: string;
  field: UseFormRegisterReturn;
  editing: boolean;
  loading: boolean;
  options?: Region[];
}) => {
  return (
    <div className="formulir" style={{ flex: 1 }}>
      <label>{label}</label>
      {editing ? (
        <input type="text" required {...field} />
      ) : (
        <select required {...field}>
          <option value="">
            {loading ? "Loading .." : options.length ? "-- Pilih --" : "-- Kosong --"}
          </option>
          {options.map((option) => (
            <option value={option.code} key={option.code}>
              {option.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};
