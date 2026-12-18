# 아키텍트 유해식의 노트 편집 가이드

## 초안

`_drafts/영문-주제.md`에 작성한다. 아래 예시에서 주제와 태그를 고른다. 제목은 독자의 질문이나 글에서 해결한 일로 정한다.

```yaml
---
layout: post
title: "응답을 받지 못한 에이전트는 다시 요청해도 될까?"
description: "이슈가 저장된 직후 연결을 끊어 보고 요청 번호에 따라 결과가 어떻게 달라지는지 살펴봅니다."
author: Ryu
topic: ai-architecture
tags: [ai-agents, idempotency, evaluation]
---
```

| 주제 | topic |
|---|---|
| AI 아키텍처 | ai-architecture |
| AI 개발 방법론과 도구 | ai-engineering |
| 소프트웨어 아키텍처 | software |
| 현장과 실험 기록 | field |
| 조직과 리더십 | leadership |
| 커리어와 자기계발 | career |
| 생각과 경험 | essay |
| 서평 | reviews |

글의 중심이 기술적 질문이면 **기술 글**, 팀이나 개인의 경험이면 **일과 성장**, 책 자체라면 **서평**으로 분류한다. 논문을 분석할 때는 해당 기술 주제를 선택하고 `논문-리뷰` 태그를 붙인다. 서평은 `기술과-과학`, `경영과-리더십`, `인문과-자기계발`, `문학과-에세이`, `인물·회고록` 같은 태그로 구분한다.

새 글은 머리말에 `topic`을 하나 지정한다. 메뉴와 검색용 카테고리는 `_data/topics.yml`과 `_data/sections.yml`에서 결정한다. 기존 글의 주제와 요약은 `_data/topics.yml`의 글 주소 목록으로도 관리할 수 있다. 머리말에 지정한 값이 우선한다.

처음에는 현장에서 생긴 질문을 짧게 적고, 한 가지 사례를 끝까지 따라간다. 가상의 테스트는 어떤 조건을 가정했는지 밝힌다. 발표자가 한 말은 자료에서 확인하고, 개인적인 해석과 구분한다. 마지막에는 독자가 직접 확인해 볼 한 가지를 남긴다.

사진은 `assets/img/blog/주제/`에 모은다. 대표 사진이 있으면 `image.path`와 `image.alt`를 함께 작성한다. 검색 결과에 보일 설명에는 글에서 확인할 수 있는 내용과 사례를 한두 문장으로 쓴다.

## 발행 전

1. 본문에 관련 글의 실제 링크를 넣는다. 연재라면 [연재 관리](series.md)에 따라 순서를 확인한다.
2. 발행할 글을 `_posts/blog/YYYY-MM-DD-영문-주제.md`로 옮기고 `date: YYYY-MM-DD HH:MM:SS +0900`을 넣는다. 미래 글은 지정 시각 이후 첫 빌드에서 공개된다. 서평은 `_posts/book-review/`에 넣으면 기본 주제가 `reviews`로 지정된다.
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

5. 발행할 파일을 검토하고 최신 원격 변경을 반영해 main에 올린다. 배포가 끝나면 글 주소, 홈의 최근 글 필터, 해당 주제 목록, 연재 목차를 확인한다.
