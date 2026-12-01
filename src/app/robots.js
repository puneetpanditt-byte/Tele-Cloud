export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/how-it-works"],
        disallow: ["/dashboard", "/api"],
      },
    ],
    sitemap: "https://telecloud.netbus.online/sitemap.xml",
  };
}
