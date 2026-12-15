# frozen_string_literal: true

# bundle exec ruby scripts/post-math.test.rb
require "jekyll"

site = Jekyll::Site.new(Jekyll.configuration("quiet" => true, "catalog_only" => true))
site.read
article = site.posts.docs.find { |post| post.url == "/posts/agentic-software-end-of-software-engineering/" }
raise "Missing math setting" unless article.data["math"] == true

# 설정을 생략한 새 글도 테마가 MathJax를 불러오는지 실제 렌더러로 확인한다.
article.data.delete("math")
article.output = Jekyll::Renderer.new(site, article).run
PostMath.verify(article)
raise "Expected all 14 formulas" unless article.content.scan(PostMath::FORMULA).size == 14
raise "Unexpected change to math" if article.content.include?('\\$')
article.output = "<article>missing script</article>"
begin
  PostMath.verify(article)
  raise "Missing script was not detected"
rescue Jekyll::Errors::FatalException
  # 배포 전 누락된 스크립트를 발견하면 빌드를 중단한다.
end

sample = Struct.new(:data, :content)
markdown = site.find_converter_instance(Jekyll::Converters::Markdown)
cases = [
  ["$C$는 계산 자원입니다.", true],
  ['$$S=(C,D,E)$$', true],
  ['가격은 $10-$20, 월 $20 또는 연 $200입니다.', false],
  ['월 $20에서 $30으로 바뀝니다.', false],
  ['`$C$`와 `$$E=mc^2$$`', false],
  ["~~~ruby\nputs '$x$'\n~~~", false],
  ['<a href="/$x$">링크</a>', false]
]
cases.each do |source, expected|
  item = sample.new({}, markdown.convert(source))
  PostMath.prepare(item)
  raise "Incorrect math detection: #{source}" unless !!item.data["math"] == expected
end
mixed = sample.new({}, markdown.convert('월 $10~$20, 변수 $x$, 예시 `$code$`'))
PostMath.prepare(mixed)
raise "Currency confused with math" unless mixed.content.include?('월 \\$10~\\$20, 변수 $x$') && mixed.content.include?('$code$')
disabled = sample.new({ "math" => false }, '<p>$x$</p>')
PostMath.prepare(disabled)
raise "Explicit opt-out ignored" if disabled.data["math"]
puts "MathJax: article, detection, mixed prices, code, opt-out and build guard passed"
