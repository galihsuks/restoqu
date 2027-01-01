import { createPath, useLocation } from "react-router-dom";

export const useLoginState = () => {
  const location = useLocation();
  return { returnTo: createPath(location) };
};
