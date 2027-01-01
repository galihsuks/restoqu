import { catalogApi } from "@/api/catalog/catalogApi";
import { queryKeys } from "@/api/queryKeys";
import { Select } from "@/components/ui/Select";
import type { CatalogKind } from "@/interfaces/catalog";

export const CatalogSelect = ({
  kind,
  label,
  value,
  names,
  taken = [],
  onChange,
}: {
  kind: CatalogKind;
  label: string;
  value: string;
  names: string[];
  taken?: string[];
  onChange: (name: string) => void;
}) => (
  <Select
    label={label}
    hideLabel={kind === "tags"}
    searchable
    disabled={!names.length}
    value={value}
    placeholder={kind === "tags" ? "Unavailable" : "Select a category"}
    options={names.map((name) => ({
      value: name,
      label: name,
      disabled: value !== name && taken.includes(name),
    }))}
    remote={{
      key: queryKeys.labels(kind),
      search: async (keywords, signal) => {
        const results = await catalogApi.list(kind, keywords, signal);
        return results.map((item) => item.name);
      },
    }}
    onChange={onChange}
  />
);
