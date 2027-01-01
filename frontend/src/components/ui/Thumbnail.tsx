import { CatalogImage } from "./CatalogImage";
export const Thumbnail = ({ file, name }: { file?: string; name: string }) => (
  <CatalogImage lazy file={file} name={name} className="h-12 w-20 min-w-16 rounded-lg" />
);
