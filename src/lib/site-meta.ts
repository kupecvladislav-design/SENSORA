const SITE_ORIGIN = "https://www.sensora-ai.pp.ua";
const SHARE_IMAGE = `${SITE_ORIGIN}/meta-image.png`;
const SHARE_IMAGE_ALT = "SENSORA — перевіряй інформацію, довіряй фактам";

export function createPageMeta(path: string, title: string, description: string) {
  const url = `${SITE_ORIGIN}${path}`;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:alt", content: SHARE_IMAGE_ALT },
      { property: "og:image:type", content: "image/png" },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "SENSORA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: SHARE_IMAGE },
      { name: "twitter:image:alt", content: SHARE_IMAGE_ALT },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
