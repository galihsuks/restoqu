import { errorMessage } from "@/api/apiError";
import { Notice } from "@/components/ui/Notice";

export const RequestError = ({ error }: { error: unknown }) => (
  <Notice>{typeof error === "string" ? error : errorMessage(error)}</Notice>
);
