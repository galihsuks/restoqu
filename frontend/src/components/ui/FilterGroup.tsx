export const FilterGroup = ({
  title,
  options,
  selected,
  multiple = false,
  onChange,
}: {
  title: string;
  options: string[];
  selected: string[];
  multiple?: boolean;
  onChange: (name: string, checked: boolean) => void;
}) => (
  <fieldset className="space-y-0.5 menu:space-y-1">
    <legend className="mb-2 text-[11px] menu:text-xs font-semibold uppercase tracking-wider text-muted">
      {title}
    </legend>
    <div className="bg-primary w-full h-[2px]"></div>
    {!options.length && <p className="text-sm text-muted">No {title.toLowerCase()} yet.</p>}
    {(multiple ? options : ["", ...options]).map((name) => (
      <label
        key={name}
        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-light has-checked:bg-primary/10 has-checked:text-primary"
      >
        <input
          type={multiple ? "checkbox" : "radio"}
          name={title}
          className="accent-primary"
          checked={selected.includes(name)}
          onChange={(e) => onChange(name, e.target.checked)}
        />
        {name || "All"}
      </label>
    ))}
  </fieldset>
);
