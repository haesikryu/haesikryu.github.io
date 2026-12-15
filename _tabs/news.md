---
title: 기술 뉴스
icon: fas fa-newspaper
order: 2
---

여러 매체의 AI·기술 기사를 자동으로 수집하고 요약합니다. 기사별 출처에서 원문을 확인할 수 있습니다.

{% assign news = site.posts | where: 'automated_news', true %}
{% assign months = news | group_by_exp: "item", "item.date | date: '%Y년 %m월'" %}
{% for month in months %}
<details class="news-month"{% if forloop.first %} open{% endif %}>
<summary>{{ month.name }} · {{ month.items.size }}편</summary>
{% include news-list.html posts=month.items %}
</details>
{% endfor %}
