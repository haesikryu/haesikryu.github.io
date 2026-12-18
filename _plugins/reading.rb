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
    next unless post.relative_path.start_with?("_posts/blog/", "_posts/book-review/")

    articles[post.url.split("/").last] = post
    post.data["article"] = true
    post.data["topic"] ||= "reviews" if post.relative_path.start_with?("_posts/book-review/")
  end

  site.data.fetch("topics").each do |key, topic|
    topic.fetch("posts", {}).each do |slug, summary|
      post = articles[slug]
      next unless post

      post.data["topic"] ||= key
      post.data["description"] ||= summary
    end
  end

  # 주제별 목록, 카테고리 아카이브, 검색과 통계에서 같은 분류를 사용한다.
  legacy = Hash.new { |hash, label| hash[label] = [] }
  articles.each_value do |post|
    topic = site.data["topics"][post.data["topic"]]
    if post.data["topic"] && !topic
      raise Jekyll::Errors::FatalException, "등록되지 않은 주제: #{post.data['topic']} (#{post.relative_path})"
    end
    section = post.data["section"] = topic ? topic.fetch("section") : "blog"
    next unless topic

    post.data["categories"].each { |label| legacy[label] << post }
    post.data["categories"] = [site.data.fetch("sections").fetch(section).fetch("title"), topic.fetch("title")]
  end

  # 이전 카테고리 주소를 즐겨찾기한 독자에게 기존 목록을 계속 제공한다.
  unless legacy.empty? || site.config["catalog_only"]
    legacy.each do |label, posts|
      next if site.categories.key?(label)

      path = "categories/#{Jekyll::Utils.slugify(label)}"
      archive = Jekyll::PageWithoutAFile.new(site, site.source, path, "index.html")
      archive.data.merge!("layout" => "page", "title" => label, "sitemap" => false,
                          "entries" => posts.sort_by(&:date).reverse)
      archive.content = '<a href="{{ \'/articles/\' | relative_url }}">전체 글 보기</a>{% include article-list.html posts=page.entries %}'
      site.pages << archive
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
