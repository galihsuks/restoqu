import { Button } from "@/components/ui/Button";
import { RouterProvider } from "react-router-dom";
import { useEffect, useState } from "react";
import { refreshSession } from "@/api/axios";
import { appRouter } from "@/routes/router";
import { Loader } from "@/components/ui/Loader";
import { RequestError } from "@/components/ui/RequestError";

export const App = () => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const restore = () => {
    setError(null);
    refreshSession()
      .then(() => setReady(true))
      .catch(setError);
  };
  useEffect(restore, []);
  if (error)
    return (
      <div className="m-auto space-y-4 p-6">
        <RequestError error={error} />
        <Button onClick={restore}>Retry</Button>
      </div>
    );
  if (!ready) return <Loader />;
  return <RouterProvider router={appRouter} />;
};
