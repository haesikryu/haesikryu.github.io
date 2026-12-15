# frozen_string_literal: true

# 첫 뉴스에는 오전·오후 구분이 없었고 같은 날 추가 발행한 파일에는 -1 등이 붙는다.
Jekyll::Hooks.register :site, :post_read do |site|
  editions = Hash.new { |hash, key| hash[key] = [] }
  site.posts.docs.each do |post|
    match = %r{\A_posts/news/(\d{4}-\d{2}-\d{2})-(daily-ai-news(?:-(am|pm))?(-\d+)?)\.md\z}.match(post.relative_path)
    next unless match

    date, legacy, period, extra = match.captures
    edition = "#{period || 'daily'}#{extra}"
    post.data["permalink"] = "/news/#{date.tr('-', '/')}/#{edition}/"
    post.data["automated_news"] = true
    editions[legacy] << post
  end

  # 공유된 이전 주소에서 독자가 발행일을 선택할 수 있게 한다.
  editions.each do |slug, posts|
    archive = Jekyll::PageWithoutAFile.new(site, site.source, "posts/#{slug}", "index.html")
    archive.data.merge!("layout" => "page", "title" => "지난 기술 뉴스", "sitemap" => false,
                        "editions" => posts.sort_by(&:date).reverse)
    archive.content = '{% include news-list.html posts=page.editions %}'
    site.pages << archive
  end

  duplicates = site.posts.docs.group_by(&:url).select { |_, posts| posts.size > 1 }
  unless duplicates.empty?
    raise Jekyll::Errors::FatalException, "중복된 글 주소: #{duplicates.keys.join(', ')}"
  end
end
