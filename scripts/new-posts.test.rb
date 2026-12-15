# frozen_string_literal: true

# bundle exec ruby scripts/new-posts.test.rb
require "jekyll"
require_relative "../_plugins/reading"

Post = Struct.new(:url, :date, :data, :relative_path)
Site = Struct.new(:time, :posts, :data)
now = Time.new(2026, 12, 15, 14, 0, 0, "+09:00")
day = 86_400
cases = {
  "fresh" => [0, false, true],
  "article" => [7 * day - 1, false, true],
  "expired" => [7 * day, false, false],
  "news" => [day - 1, true, true],
  "expired-news" => [day, true, false],
  "edited" => [28 * day, false, false],
  "future" => [-1, false, false]
}
docs = cases.map do |slug, (age, news, _)|
  Post.new("/#{slug}/", now - age,
           { "automated_news" => news, "last_modified_at" => now },
           "_posts/#{news ? 'news' : 'blog'}/#{slug}.md")
end
site = Site.new(now, Struct.new(:docs).new(docs), { "topics" => {}, "series" => {} })
Jekyll::Hooks.trigger :site, :post_read, site
recent = site.data.fetch("recent_posts")
cases.each do |slug, (age, news, visible)|
  published = now.to_i - age
  expires = published + (news ? day : 7 * day)
  expected = visible ? [published * 1000, expires * 1000] : nil
  raise "Unexpected badge for #{slug}" unless recent["/#{slug}/"] == expected
end
puts "NEW: #{cases.size} publication and expiry checks passed"
