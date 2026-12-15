---
title: Portfolio
icon: fas fa-project-diagram
order: 4
layout: page
---

# 포트폴리오

안녕하세요! 저는 SW 아키텍트/시니어 개발자 유해식입니다.
- **전문 분야**: 마이크로서비스 아키텍처, 클라우드 네이티브, AI/ML, DevOps
- **경력**: 20년 이상, 대기업/공공/교육 등 다양한 프로젝트 리딩 및 멘토링 경험
- **기술스택**: Java, Spring Boot, React, TypeScript, AWS, Docker, Kubernetes, Python 등
- **주요 활동**: 대외 강의, 멘토링, 오픈소스, 기술 블로그 운영

---

## 프로젝트별 포트폴리오

{% assign projects = site.posts | where_exp: 'post', "post.path contains '_posts/portfolio/'" %}
{% include article-list.html posts=projects %}

---

> 각 프로젝트명을 클릭하면 상세 내용을 볼 수 있습니다. 

---