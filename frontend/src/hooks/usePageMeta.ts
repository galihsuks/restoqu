import { useEffect } from "react";
import { defaultSiteUrl, previewAlt } from "@/constants/seo";

const origin = new URL(import.meta.env.VITE_SITE_URL || defaultSiteUrl).origin;
type PageMeta = {
  title: string;
  description?: string;
  path?: string;
  image?: string;
};

const setMeta = (key: string, value?: string) => {
  const attribute = key.startsWith("og:") ? "property" : "name";
  const current = document.head.querySelector<HTMLMetaElement>(
    "meta[" + attribute + '="' + key + '"]',
  );
  if (!value) {
    current?.remove();
    return;
  }
  const tag = current ?? document.createElement("meta");
  tag.setAttribute(attribute, key);
  tag.content = value;
  if (!current) document.head.append(tag);
};

// Pages without an explicit public path are private or utility pages.
export const usePageMeta = ({ title, description, path, image }: PageMeta) => {
  useEffect(() => {
    const url = path ? new URL(path, origin).href : undefined;
    const pageTitle = path ? title : title + " | Restoqu";
    const preview =
      image && URL.canParse(image, origin)
        ? new URL(image, origin).href
        : origin + "/img/og-image.jpg";
    const alt = image ? title : previewAlt;
    document.title = pageTitle;
    setMeta("description", description);
    setMeta("robots", url ? "index, follow" : "noindex, nofollow");
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (url) {
      const link = canonical ?? document.createElement("link");
      link.rel = "canonical";
      link.href = url;
      if (!canonical) document.head.append(link);
    } else canonical?.remove();
    setMeta("og:url", url);
    for (const prefix of ["og", "twitter"]) {
      setMeta(prefix + ":title", pageTitle);
      setMeta(prefix + ":description", description);
      setMeta(prefix + ":image", preview);
      setMeta(prefix + ":image:alt", alt);
    }
    setMeta("og:image:width", image ? undefined : "1200");
    setMeta("og:image:height", image ? undefined : "630");
  }, [title, description, path, image]);
};
