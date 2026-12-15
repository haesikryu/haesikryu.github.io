---
title: 연재
order: 10
icon: fas fa-layer-group
---

{% for pair in site.data.series %}
<h2 id="{{ pair[0] }}">{{ pair[1].title }}</h2>
<p>{{ pair[1].summary }}</p>
{% assign series = pair[1] %}
{% include series-list.html series=series %}
{% endfor %}
