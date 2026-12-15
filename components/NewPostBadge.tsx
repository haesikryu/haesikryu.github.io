import { useEffect, useState } from "react";

type PublicationWindow = [published: number, expires: number];
const windows: Record<string, PublicationWindow> = JSON.parse(
  document.getElementById("react-islands-root")?.dataset.recentPosts || "{}"
);

// Jekyll 목록과 비동기로 들어오는 추천 글 모두 같은 발행 시각으로 판정한다.
export function NewPostBadge({ url }: { url: string }) {
  const [now, setNow] = useState(Date.now);
  const [published, expires] = windows[url] ?? [];
  const active = published <= now && now < expires;

  useEffect(() => {
    if (!active) return;
    const refresh = () => setNow(Date.now());
    const timer = window.setTimeout(refresh, Math.max(0, expires - Date.now()));
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [active, expires]);

  return active ? <span className="post-new-badge" lang="en">NEW</span> : null;
}
