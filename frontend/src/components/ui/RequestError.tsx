import { errorMessage } from "@/api/apiError";

export const RequestError = ({ error }: { error: unknown }) =>
  error ? (
    <div role="alert" className="message mb-3">
      {errorMessage(error)}
    </div>
  ) : null;
