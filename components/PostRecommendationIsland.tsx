import { useEffect, useMemo } from "react";
import { useRecommendationContext } from "../contexts/RecommendationContext";
import { useRecommendationGraph } from "../hooks/useRecommendations";
import { inlineRecommendations } from "../utils/inlineRecommendations";
import { graphPathFromPageUrl } from "../utils/jekyllPageUrl";
import { RecommendationWidget } from "./RecommendationWidget";

export type PostRecommendationIslandProps = {
  baseUrl: string;
  /** Jekyll `page.url` (baseurl 포함 가능) */
  currentPostUrl: string;
};

export function PostRecommendationIsland(props: PostRecommendationIslandProps) {
  const { baseUrl, currentPostUrl } = props;
  const graphPath = useMemo(
    () => graphPathFromPageUrl(currentPostUrl, baseUrl),
    [currentPostUrl, baseUrl],
  );

  const { markAsRead, readHistory } = useRecommendationContext();
  const { data, isLoading, error } = useRecommendationGraph(baseUrl);
  const recommendations = useMemo(
    () => (data ? inlineRecommendations(data, graphPath, readHistory) : []),
    [data, graphPath, readHistory],
  );

  useEffect(() => {
    if (/^\/(posts|news|portfolio)\/.+/.test(graphPath)) markAsRead(graphPath);
  }, [graphPath, markAsRead]);

  if (!graphPath) return null;

  if (error) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        추천을 불러오지 못했습니다.
      </div>
    );
  }

  return (
    <RecommendationWidget
      recommendations={recommendations}
      baseUrl={baseUrl}
      isLoading={isLoading}
    />
  );
}
