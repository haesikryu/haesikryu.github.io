# 기술 블로그 편집 가이드

## 초안

`_drafts/영문-주제.md`에 작성한다. 아래 예시에서 주제와 태그를 고른다. 제목은 독자의 질문이나 글에서 해결한 일로 정한다.

```yaml
---
layout: post
title: "응답을 받지 못한 에이전트는 다시 요청해도 될까?"
description: "이슈가 저장된 직후 연결을 끊어 보고 요청 번호에 따라 결과가 어떻게 달라지는지 살펴봅니다."
author: Ryu
topic: ai-architecture
categories: [Blog, AI]
tags: [ai-agents, idempotency, evaluation]
---
```

| 주제 | topic |
|---|---|
| AI 아키텍처 | ai-architecture |
| AI 개발 방법론과 도구 | ai-engineering |
| 소프트웨어 아키텍처 | software |
| 현장과 실험 기록 | field |
| 책과 논문, 커리어 | insights |

처음에는 현장에서 생긴 질문을 짧게 적고, 한 가지 사례를 끝까지 따라간다. 가상의 테스트는 어떤 조건을 가정했는지 밝힌다. 발표자가 한 말은 자료에서 확인하고, 개인적인 해석과 구분한다. 마지막에는 독자가 직접 확인해 볼 한 가지를 남긴다.

사진은 `assets/img/blog/주제/`에 모은다. 대표 사진이 있으면 `image.path`와 `image.alt`를 함께 작성한다. 검색 결과에 보일 설명에는 글에서 확인할 수 있는 내용과 사례를 한두 문장으로 쓴다.

## 발행 전

1. 본문에 관련 글의 실제 링크를 넣는다. 연재라면 [연재 관리](series.md)에 따라 순서를 확인한다.
2. 발행할 글을 `_posts/blog/YYYY-MM-DD-영문-주제.md`로 옮기고 `date: YYYY-MM-DD HH:MM:SS +0900`을 넣는다. 미래 글은 지정 시각 이후 첫 빌드에서 공개된다. 서평은 `_posts/book-review/`와 `categories: [Book Review]`를 쓴다.
3. 로컬 미리보기는 `bundle exec jekyll serve --drafts`로 확인한다. 배포용 빌드에는 초안을 포함하지 않는다.
4. Ruby와 Node 의존성을 설치한 뒤 아래 순서로 검증한다. 추천·검색·통계 데이터는 배포 중에도 재생성된다. 로컬에서 생성한 빌드 결과물은 원고 커밋에서 제외한다.

```sh
npm run generate-embeddings
npm run generate-graph
npm run generate-dashboard
npm run build:rag
npm run build:kg
JEKYLL_ENV=production bundle exec jekyll build
node scripts/check-content.js
bundle exec htmlproofer _site --disable-external --check-html --allow-hash-href=true
```

5. 발행할 파일을 검토하고 최신 원격 변경을 반영해 main에 올린다. 배포가 끝나면 글 주소, 기술 글 목록, 연재 목차를 확인한다.
