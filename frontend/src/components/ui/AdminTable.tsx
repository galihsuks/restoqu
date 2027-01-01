export const AdminTable = ({
  columns,
  children,
}: {
  columns: string[];
  children: React.ReactNode;
}) => (
  <div className="overflow-x-auto rounded-2xl border border-line">
    <table className="w-full text-left text-sm text-secondary [&_td]:px-4 [&_td]:py-3">
      <thead className="bg-secondary/5">
        <tr>
          {columns.map((name) => (
            <th key={name} className="whitespace-nowrap px-4 py-3 font-medium">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line [&_tr:hover]:bg-light">{children}</tbody>
    </table>
  </div>
);
