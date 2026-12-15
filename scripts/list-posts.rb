# frozen_string_literal: true

require "jekyll"
require "json"

# Jekyll이 공개 대상으로 읽은 글의 실제 URL을 검색, 추천, 통계에 같이 쓴다.
site = Jekyll::Site.new(Jekyll.configuration("quiet" => true, "catalog_only" => true, "strict_front_matter" => true))
site.read
posts = site.posts.docs.map do |post|
  {
    path: post.relative_path, url: post.url, title: post.data.fetch("title"),
    date: post.date.iso8601, tags: post.data["tags"] || []
  }
end
puts JSON.generate(posts)
