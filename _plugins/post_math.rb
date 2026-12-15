# frozen_string_literal: true

require "nokogiri"

module PostMath
  SKIP = %w[pre code script style textarea noscript].freeze

  # Kramdown은 독립 수식의 $$...$$를 \[...\]로, 문장 안 수식을 \(...\)로 변환한다.
  # $20~$30 같은 가격 범위는 여는 기호와 닫는 기호로 짝짓지 않는다.
  FORMULA = /
    \\\[.+?\\\] | \\\(.+?\\\) | \$\$.+?\$\$ |
    (?<![\\$])\$(?![\s$])[^$\n]+?(?<!\s)\$(?![\d$])
  /mx

  def self.prepare(post)
    return if post.data["math"] == false
    return unless post.content.match?(/\$|\\[\[(]/)

    html = Nokogiri::HTML5.fragment(post.content)
    prose = html.xpath(".//text()").reject do |node|
      node.ancestors.any? { |parent| SKIP.include?(parent.name) }
    end
    return unless post.data["math"] || prose.any? { |node| FORMULA.match?(node.text) }

    post.data["math"] = true
    # 수식이 있는 문단의 가격 기호도 MathJax가 수식으로 읽지 않도록 보호한다.
    changed = false
    prose.each do |node|
      next unless node.text.include?("$")

      protected_text = node.text.gsub(/#{FORMULA}|(?<!\\)\$/) { |part| part == "$" ? '\$' : part }
      next if protected_text == node.text

      node.content = protected_text
      changed = true
    end
    post.content = html.to_html if changed
  end

  def self.verify(post)
    return unless post.data["math"]
    return if post.output.match?(/<script\b[^>]*\bid=["']MathJax-script["'][^>]*\bsrc=["'][^"']+["']/i)

    raise Jekyll::Errors::FatalException, "#{post.relative_path} 수식 표시에 필요한 MathJax 스크립트가 누락됐습니다."
  end
end

Jekyll::Hooks.register(:posts, :post_convert) { |post| PostMath.prepare(post) }
Jekyll::Hooks.register(:posts, :post_render) { |post| PostMath.verify(post) }
