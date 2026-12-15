---
title: RAG Chatbot
icon: fas fa-robot
order: 98
permalink: /blog/rag-chatbot/
---

블로그 글을 문단 단위로 나눠 질문과 가까운 내용을 찾습니다. 기본 검색 범위는 직접 작성한 글과 서평, 포트폴리오입니다. 기술 뉴스까지 포함해 검색할 수 있습니다.

{% unless site.rag_chat.enabled %}
현재 대화 기능은 꺼져 있습니다. [지식 그래프](/knowledge-graph/)에서 관련 글을 찾거나 [대시보드](/dashboard/)에서 색인 현황을 확인할 수 있습니다.
{% endunless %}
