export function formatPostDate(date: string, month: "short" | "long" = "short") {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month,
    day: "numeric"
  }).format(new Date(date));
}

export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
