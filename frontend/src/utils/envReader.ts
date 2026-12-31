export const origin = (import.meta.env.VITE_BACKEND_URL || "http://localhost:3000").replace(
  /\/+$/,
  "",
);

export const isRemoteImage = (value: string) => /^https?:\/\//i.test(value);

export const imageUrl = (file?: string) =>
  file ? (isRemoteImage(file) ? file : origin + "/image/" + file) : undefined;
