---
title: 기술 글
icon: fas fa-pen
order: 1
---

<nav class="topic-links" aria-label="글 주제">
{% for pair in site.data.topics %}
<a href="#{{ pair[0] }}">{{ pair[1].title }}</a>
{% endfor %}
</nav>

{% assign articles = site.posts | where: 'article', true %}
{% for pair in site.data.topics %}
{% assign entries = articles | where: 'topic', pair[0] %}
<h2 id="{{ pair[0] }}">{{ pair[1].title }} <small>{{ entries.size }}편</small></h2>
{% include article-list.html posts=entries %}
{% endfor %}
{% assign other = articles | where_exp: 'entry', 'entry.topic == nil' %}
{% if other.size > 0 %}
<h2>그 밖의 글</h2>
{% include article-list.html posts=other %}
{% endif %}

[연도별 전체 목록](/archives/) · [태그](/tags/) · [카테고리](/categories/)
