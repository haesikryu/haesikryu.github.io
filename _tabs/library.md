---
title: 서재
order: 11
icon: fas fa-book
---

## 저서와 강의

- [도메인 주도 설계로 시작하는 마이크로서비스 개발](/portfolio/microservice_dev_using_ddd/)
- [강의 커리큘럼](https://haesikryu.github.io/edubox/#curriculum)

## 서평

{% assign reviews = site.posts | where_exp: 'post', "post.path contains '_posts/book-review/'" %}
{% include article-list.html posts=reviews %}

## 함께 읽기

- [도메인 스토리텔링 연재](/series/#storytelling)
- [책과 논문, 커리어에 관한 글](/blog/#insights)
