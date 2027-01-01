import type { Region } from "@/interfaces/address";
import { Field, Input } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { queryKeys } from "@/api/queryKeys";
import { regionApi, type Level } from "@/api/region/regionApi";

export const RegionSelector = ({
  label,
  level,
  parentCode,
  value,
  onChange,
  editing,
  loading,
  options = [],
}: {
  label: string;
  level: Level;
  parentCode: string;
  value: string;
  onChange: (value: string) => void;
  editing: boolean;
  loading: boolean;
  options?: Region[];
}) => {
  if (editing)
    return (
      <Field label={label}>
        <Input required value={value} onChange={(event) => onChange(event.target.value)} />
      </Field>
    );
  return (
    <Select
      key={parentCode}
      label={label}
      searchable
      value={value}
      onChange={onChange}
      disabled={!options.length}
      placeholder={
        loading ? "Loading…" : options.length ? "Select an option" : "No options available"
      }
      options={options.map((region) => ({ value: region.code, label: region.name }))}
      remote={{
        key: queryKeys.region(level, parentCode),
        search: async (keywords, signal) => {
          const regions = await regionApi.index(level, parentCode, keywords, signal);
          return regions.map((region) => region.code);
        },
      }}
    />
  );
};
