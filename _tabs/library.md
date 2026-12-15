---
title: 서재
order: 11
icon: fas fa-book
---

## 저서와 강의

- [도메인 주도 설계로 시작하는 마이크로서비스 개발](/portfolio/microservice_dev_using_ddd/)

### EduBox

{% assign edubox = site.data.projects.edubox %}
- [{{ edubox.links.curriculum.label }}]({{ edubox.url }}{{ edubox.links.curriculum.fragment }}) · 원하는 과정을 골라 한국어 음성 해설과 함께 공부하세요.
- [{{ edubox.links.live.label }}]({{ edubox.url }}{{ edubox.links.live.fragment }}) · 강사가 보낸 참여 링크나 코드를 입력하세요.
- [{{ edubox.links.instructor.label }}]({{ edubox.url }}{{ edubox.links.instructor.fragment }}) · 등록된 강사 계정으로 로그인하고 교안과 시작할 레슨을 선택하세요.

## 책을 읽고 나누는 곳

- [여백]({{ site.data.projects.reader.url }})에서 소장한 PDF와 EPUB을 읽고 메모를 남길 수 있습니다.
- [여백 라운지]({{ site.data.projects.lounge.url }})에서 다른 독자들의 추천과 완독 감상을 만나 보세요.

## 서평

{% assign reviews = site.posts | where_exp: 'post', "post.path contains '_posts/book-review/'" %}
{% include article-list.html posts=reviews %}

## 함께 읽기

- [도메인 스토리텔링 연재](/series/#storytelling)
- [책과 논문, 커리어에 관한 글](/blog/#insights)
