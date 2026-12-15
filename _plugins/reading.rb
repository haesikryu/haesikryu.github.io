# frozen_string_literal: true

Jekyll::Hooks.register :site, :post_read do |site|
  # 상단 경로와 모바일 제목에도 테마의 '정보' 대신 소개 페이지의 제목을 쓴다.
  site.data.dig("locales", "ko-KR", "tabs")&.delete("about")

  # AI/ai, DDD/ddd 등 같은 주소를 쓰는 분류는 한 목록으로 모은다.
  %w[tags categories].each do |field|
    labels = {}
    site.posts.docs.each do |post|
      post.data[field] = Array(post.data[field]).map do |label|
        labels[Jekyll::Utils.slugify(label.to_s)] ||= label.to_s
      end.uniq
    end
  end

  # 추천 글까지 같은 발행 시각을 쓰되, 만료된 글의 정보는 페이지에 싣지 않는다.
  recent = site.data["recent_posts"] = {}
  site.posts.docs.each do |post|
    published = post.date.to_i
    expires = published + (post.data["automated_news"] ? 1 : 7) * 86_400
    next unless published <= site.time.to_i && site.time.to_i < expires

    recent[post.url] = [published * 1000, expires * 1000]
  end

  articles = {}
  site.posts.docs.each do |post|
    next unless post.relative_path.start_with?("_posts/blog/")

    articles[post.url.split("/").last] = post
    post.data["article"] = true
  end

  site.data.fetch("topics").each do |key, topic|
    topic["posts"].each do |slug, summary|
      post = articles[slug]
      next unless post

      post.data["topic"] ||= key
      post.data["description"] ||= summary
    end
  end

  site.data.fetch("series").each do |key, series|
    series["items"] = series["posts"].filter_map do |slug|
      post = articles[slug]
      next unless post

      post.data["series_key"] = key
      { "url" => post.url, "title" => post.data["title"], "date" => post.date }
    end
  end
end
