---
title: 프로젝트
icon: fas fa-project-diagram
order: 4
layout: page
description: "하나의 교안으로 개인 학습과 실시간 수업을 지원하는 EduBox, PDF·EPUB 전자책 리더 여백, 독서 커뮤니티 여백 라운지를 소개합니다."
---

요즘은 강의와 독서에 쓰는 도구를 직접 만들고 있습니다. 수업에서 배운 내용을 혼자 복습할 때, 읽던 책을 다시 펼칠 때, 다 읽은 책을 누군가에게 권하고 싶을 때 써 보세요.
{: .project-intro }

{% include projects.html %}

## 포트폴리오

{% assign projects = site.posts | where_exp: 'post', "post.path contains '_posts/portfolio/'" %}
{% include article-list.html posts=projects %}

## 개발과 교육 경험

20년 넘게 기업과 공공·교육 분야에서 소프트웨어 개발과 설계를 맡아 왔습니다. 마이크로서비스 아키텍처, 클라우드 네이티브, AI와 머신러닝, DevOps를 다루고, 프로젝트에 따라 Java, Spring Boot, React, TypeScript, AWS, Docker, Kubernetes, Python을 사용해 왔습니다.
강의와 멘토링, 오픈소스 활동을 병행하며 배운 내용을 이 블로그에 기록합니다.

[경력과 업무 프로젝트 보기]({{ '/about/' | relative_url }}#career)
