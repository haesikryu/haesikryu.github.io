import { NewPostBadge } from "./NewPostBadge";
import { ArrowUpRight } from "lucide-react";
import type { InlineRecommendation } from "../utils/inlineRecommendations";

type Props = {
  recommendations: InlineRecommendation[];
  baseUrl: string;
  isLoading: boolean;
};

export function RecommendationWidget({
  recommendations,
  baseUrl,
  isLoading,
}: Props) {
  if (isLoading) return <p role="status">함께 읽을 글을 찾고 있습니다.</p>;
  if (!recommendations.length) return null;

  return (
    <section
      className="post-reading"
      aria-labelledby="recommendation-widget-heading"
    >
      <h2 id="recommendation-widget-heading">함께 읽을 글</h2>
      <ul>
        {recommendations.map(({ node, kind, reason, detail }) => (
          <li key={node.id}>
            <a href={baseUrl.replace(/\/$/, "") + node.id}>
              <span className="post-reading-title">{node.name}<NewPostBadge url={node.id} /></span>
              <span className="post-reading-why">
                <span className={"post-reading-reason is-" + kind}>
                  {reason}
                </span>
                {detail && <span>{detail}</span>}
              </span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
