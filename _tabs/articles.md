---
title: 전체 글
icon: fas fa-list
order: 13
---

<nav class="topic-links" aria-label="분야별 글">
{% for pair in site.data.sections %}
  <a href="{{ '/' | append: pair[0] | append: '/' | relative_url }}">{{ pair[1].filter | default: pair[1].title }}</a>
{% endfor %}
</nav>

{% assign articles = site.posts | where: 'article', true %}
{% include article-list.html posts=articles %}
