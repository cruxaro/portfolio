const { origin, image, routes } = require("../content/seo.json");
const homeUrl = origin + "/";
const person = homeUrl + "#person";
const website = homeUrl + "#website";
const profileGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": person, name: "Sidharth Bajoji", jobTitle: "Software Developer", url: homeUrl, sameAs: ["https://github.com/orivstelq"] },
    { "@type": "ProfilePage", "@id": homeUrl + "#profile", url: homeUrl, mainEntity: { "@id": person }, isPartOf: { "@id": website } },
    { "@type": "WebSite", "@id": website, url: homeUrl, name: "Sidharth Bajoji", inLanguage: "en" },
  ],
};

function metadataFor(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const isPage = Object.hasOwn(routes, path);
  const [title, description] = isPage ? routes[path] : [
    "Page not found | Sidharth Bajoji",
    "The requested page was not found on Sidharth Bajoji’s portfolio.",
  ];
  const canonical = isPage ? origin + path : null;
  return {
    title,
    canonical,
    tags: [
      ["name", "description", description],
      ["name", "robots", isPage ? null : "noindex, follow"],
      ["property", "og:title", title],
      ["property", "og:description", description],
      ["property", "og:type", path === "/" ? "profile" : "website"],
      ["property", "og:site_name", "Sidharth Bajoji"],
      ["property", "og:url", canonical],
      ["property", "og:image", origin + image],
      ["property", "og:image:width", "1200"],
      ["property", "og:image:height", "630"],
      ["property", "og:image:alt", "Sidharth Bajoji, Software Developer, Data Engineering, Applied AI"],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", title],
      ["name", "twitter:description", description],
      ["name", "twitter:image", origin + image],
      ["name", "twitter:image:alt", "Sidharth Bajoji, Software Developer, Data Engineering, Applied AI"],
    ],
  };
}

module.exports = { homeUrl, metadataFor, profileGraph };
