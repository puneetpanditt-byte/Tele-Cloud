export default function sitemap() {
  return [
    {
      url: "https://telecloud.netbus.online",
      lastModified: new Date("2026-12-01"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://telecloud.netbus.online/how-it-works",
      lastModified: new Date("2026-12-01"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
