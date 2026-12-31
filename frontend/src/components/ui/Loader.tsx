import { LoaderCircle } from "lucide-react";

export const Loader = () => (
  <div className="flex justify-center py-10" role="status" aria-label="Loading">
    <LoaderCircle className="animate-spin" />
  </div>
);
