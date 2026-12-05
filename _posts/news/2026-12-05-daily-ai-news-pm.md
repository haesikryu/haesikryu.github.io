---
categories:
- news
- ai
date: 2026-12-05 13:53:06 +0900
layout: post
tags:
- ai
- github
- openssh
- chrome
- openai
- sierra
- codex
- "\uC624\uD508\uC18C\uC2A4"
title: "GitHub, SSH\uC5D0 \uD3EC\uC2A4\uD2B8 \uC591\uC790 \uD0A4 \uAD50\uD658 \uC635\
  \uC158 \uCD94\uAC00 \uB4F1 5\uAC1C \uAE30\uC0AC"
---

안녕하세요!

이번 digest에는 **5개의 기사**가 실렸습니다.


## 1. GitHub, SSH에 포스트 양자 키 교환 옵션 추가
**Summary:** GitHub는 SSH 연결 시 키 교환과 인증을 별도로 점검하도록 안내하고, 하이브리드 포스트 양자 키 교환인 `mlkem768x25519‑sha256`을 지원한다고 발표했습니다. 다만 현재 OpenSSH 10.6과 GitHub 양쪽 모두 순수 포스트 양자 옵션을 제공하지 않으며, SSH 인증 단계에서는 아직 PQC(포스트 양자 암호) 옵션이 없어서 RSA‑3072 또는 P‑384 인증 키 사용을 권고합니다. 사용자는 `~/.ssh/config` 파일에 GitHub 전용 키 교환 알고리즘과 인증 키를 지정해 원하는 설정을 강제할 수 있습니다.

**Why it matters:** 클라우드와 오픈소스 개발 환경에서 SSH는 가장 기본적인 보안 채널입니다. 양자 컴퓨터가 실용화될 경우 기존 RSA와 ECC 기반 인증이 취약해질 위험이 있기 때문에, 포스트 양자 대응을 미리 준비하는 것이 필수적입니다. GitHub가 주요 플랫폼으로서 이러한 옵션을 제공하면, 개발자와 기업이 양자 위협에 대비한 전환을 서서히 진행할 수 있게 됩니다.

**Source:** [GitHub SSH의 포스트 양자 암호 대응](https://news.hada.io/topic?id=38402&utm_source=geeknews&utm_medium=rss&utm_campaign=news)

## 2. Chrome, 3월부터 인기 HTTPS 인증서 신뢰 중단 예정
**Summary:** 구글은 2026년 3월부터 Chrome 브라우저가 널리 사용되는 일부 HTTPS 인증서를 자동으로 신뢰하지 않겠다고 발표했습니다. 이는 포스트 양자 내성 인증서가 아직 충분히 배포되지 않은 상황에서, 기존 RSA 기반 인증서가 양자 공격에 취약해질 위험을 최소화하기 위한 조치입니다. 웹사이트 운영자는 조만간 양자 내성 인증서로 전환하거나, 기존 인증서에 대한 교체 계획을 수립해야 합니다.

**Why it matters:** 웹 트래픽의 거의 전부가 HTTPS를 통해 보호되고 있는 현재, 브라우저가 인증서 신뢰 정책을 바꾸면 전 세계 수십억 사용자의 보안 수준에 직접적인 영향을 미칩니다. 포스트 양자 인증서 전환이 가속화되면서, 보안 기업과 인증기관은 새로운 표준을 마련해야 하고, 웹 개발자들은 인증서 관리와 배포 프로세스를 재정비해야 합니다.

**Source:** [Chrome will stop trusting popular HTTPS certificates in March](https://arstechnica.com/security/2026/12/chrome-will-stop-trusting-popular-https-certificates-in-march/)

## 3. OpenAI, 독립 평가자 접근 제한 논란
**Summary:** OpenAI는 자체 연구실에서 독립 평가자를 호스팅하는 파일럿 프로그램을 운영 중이지만, 최근 Apollo Research 관계자는 평가자들이 프로젝트에 접근하는 데 제약이 늘어나고 있다고 폭로했습니다. OpenAI는 보안과 모델 남용 방지를 이유로 제한을 두고 있지만, 투명성 부족과 연구 커뮤니티와의 신뢰 손상이 우려된다는 비판이 제기되고 있습니다.

**Why it matters:** 인공지능 모델의 위험성을 객관적으로 평가하려면 외부 전문가들의 독립적인 검증이 필수적입니다. 평가자 접근을 제한하면 모델 안전성 검증 과정이 불투명해져, AI 윤리와 규제 논의에 부정적인 영향을 미칠 수 있습니다. 또한, OpenAI가 시장 주도적 입장을 유지하면서도 신뢰를 잃지 않으려면 투명한 절차가 필요합니다.

**Source:** [OpenAI is restricting its independent evaluators, Apollo Research exec says](https://techcrunch.com/2026/12/04/openai-is-restricting-its-independent-evaluators-apollo-research-exec-says/)

## 4. 캘리포니아 정부, ChatGPT Enterprise 무료 제공 확대
**Summary:** 캘리포니아 주와 지방 정부 기관은 이제 ChatGPT Enterprise를 월 사용료 없이 이용할 수 있게 되었습니다. 사용량에 대한 50% 할인이 적용되며, 플랫폼 비용이 면제돼 공공 서비스와 내부 업무 효율성을 크게 높일 수 있습니다. 신청 방법과 견적 요청 절차는 공식 페이지에서 확인할 수 있습니다.

**Why it matters:** 공공 부문에서 AI 도입이 가속화됨에 따라, 비용 부담이 큰 장애물이 종종 발생합니다. 이번 정책은 AI 활용을 민주화하고, 행정 업무 자동화·민원 처리·데이터 분석 등 다양한 영역에서 생산성을 향상시킬 전망입니다. 또한, 다른 주와 국가에도 비슷한 AI 지원 정책이 확산될 가능성을 보여줍니다.

**Source:** [Expanding AI access for California’s public servants](https://openai.com/index/expanding-ai-access-california-government)

## 5. Sierra, 내부 AI 플랫폼 구축에 Codex 활용해 3개월 작업을 2일 만에 완료
**Summary:** SaaS 기업 Sierra는 OpenAI Codex를 이용해 내부 AI 플랫폼을 구축했습니다. 이 플랫폼은 직원들이 질문에 대한 답변을 찾고, 회의 준비를 돕고, 코드 배포까지 자동화하는 등 다양한 업무를 지원합니다. 결과적으로 기존 3개월에 걸리던 작업을 2일 안에 완성해 생산성을 크게 끌어올렸습니다.

**Why it matters:** 기업 내부에서 AI 도구를 효율적으로 활용하면 인력 비용 절감과 업무 속도 향상이 동시에 이루어집니다. Codex와 같은 코드 생성 모델이 실제 비즈니스 프로세스에 적용되는 사례가 늘어나면서, AI 기반 자동화 솔루션 시장이 급성장할 것으로 기대됩니다. 또한, 기업들은 AI 도입 시 보안·프라이버시 관리에도 더욱 신경 써야 합니다.

**Source:** [Sierra completes 3 months of work in 2 days with Codex](https://openai.com/business/customer-stories/sierra-internal-ai-codex)