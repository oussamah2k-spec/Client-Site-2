import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { siteConfig } from "../config/site";

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });
}

function upsertCanonical(href) {
  let link = document.head.querySelector("link[rel='canonical']");

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }

  link.setAttribute("href", href);
}

export default function SEO({ title, description, image }) {
  const location = useLocation();

  useEffect(() => {
    const pageTitle = title || siteConfig.seo.defaultTitle;
    const pageDescription = description || siteConfig.seo.defaultDescription;
    const pageImage = image || siteConfig.seo.defaultImage;
    const pageUrl = `${siteConfig.seo.siteUrl}${location.pathname}`;

    document.title = pageTitle;

    upsertMeta("meta[name='description']", { name: "description", content: pageDescription });
    upsertMeta("meta[property='og:title']", { property: "og:title", content: pageTitle });
    upsertMeta("meta[property='og:description']", { property: "og:description", content: pageDescription });
    upsertMeta("meta[property='og:image']", { property: "og:image", content: pageImage });
    upsertMeta("meta[property='og:url']", { property: "og:url", content: pageUrl });
    upsertMeta("meta[name='twitter:title']", { name: "twitter:title", content: pageTitle });
    upsertMeta("meta[name='twitter:description']", { name: "twitter:description", content: pageDescription });
    upsertMeta("meta[name='twitter:image']", { name: "twitter:image", content: pageImage });
    upsertCanonical(pageUrl);
  }, [description, image, location.pathname, title]);

  return null;
}