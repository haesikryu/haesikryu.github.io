---
title: 소개
icon: fas fa-info-circle
order: 9
description: "SK(주) AX에서 SW Architect와 AI Architect로 일하는 유해식입니다. 마이크로서비스 설계와 AI 에이전트 평가, 개발자의 성장에 관한 글을 씁니다."
---

<div class="about-author" markdown="1">

안녕하세요. SK(주) AX에서 SW Architect와 AI Architect로 일하는 **유해식**입니다.
{: .about-lead }

비행 시뮬레이터에 들어가는 소프트웨어를 만들며 개발자로 첫발을 뗐습니다. 이후에는 기업의 업무 시스템을 마이크로서비스로 나누고, 클라우드 환경에 맞게 설계하는 일을 해 왔습니다. 요즘은 기업의 AI 에이전트 구축을 돕고, 개발팀과 함께 AI를 활용해 일하는 방법을 고민합니다.

<nav class="topic-links" aria-label="유해식의 활동과 연락처">
  <a href="{{ '/portfolio/' | relative_url }}">개인 프로젝트</a>
  <a href="{{ site.data.projects.edubox.url }}{{ site.data.projects.edubox.links.curriculum.fragment }}">EduBox 강의 커리큘럼</a>
  <a href="https://github.com/{{ site.github.username }}">GitHub</a>
  <a href="#contact">연락하기</a>
</nav>
<nav class="topic-links about-index" aria-label="소개 페이지 목차">
  <a href="#teaching">강의 이력</a>
  <a href="#career">경력</a>
  <a href="#projects">업무 프로젝트</a>
  <a href="#mentoring">멘토링</a>
  <a href="#qualifications">자격과 교육 이수</a>
</nav>

## 직접 만드는 서비스

강의를 하다 보면 어느 대목에서 설명을 더 해야 할지 궁금합니다. 그래서 [EduBox]({{ site.data.projects.edubox.url }})에 [실시간 수업]({{ site.data.projects.edubox.url }}{{ site.data.projects.edubox.links.live.fragment }})을 만들었습니다. 제가 교안을 넘기면 교육생 화면도 함께 바뀝니다. 중간중간 퀴즈와 투표를 열어 응답을 보고 설명의 속도를 조절합니다. 수업이 끝나면 각자 같은 교안을 다시 펼쳐 헷갈렸던 부분만 한국어 음성 해설로 들을 수 있습니다.

책을 읽을 때 쓰는 도구도 두 가지가 있습니다. [여백]({{ site.data.projects.reader.url }})은 PDF와 EPUB을 읽고 메모를 남기는 개인 서재이고, [여백 라운지]({{ site.data.projects.lounge.url }})는 다른 독자에게 책을 추천하고 감상을 나누는 공간입니다.

## 이곳에 쓰는 글

회의록을 읽고 할 일을 등록해 달라고 했더니 에이전트가 “다 했습니다”라고 답합니다. 이슈 목록을 열어 보니 빠진 일도 없고 중복도 없습니다. 그럼 이 에이전트는 테스트를 통과한 걸까요?

이런 질문이 생기면 구체적인 예를 하나 놓고 따져 봅니다. 왜 그렇게 설계했는지, 의도한 대로 동작하는지 어떻게 확인했는지 이곳에 기록합니다.

<ul class="about-reading">
  <li>
    <span>AI 에이전트</span>
    <a href="{{ '/posts/reinvent-2026-agent-evaluation/' | relative_url }}">결과가 맞아도 도구 호출 기록을 왜 볼까요?</a>
  </li>
  <li>
    <span>마이크로서비스</span>
    <a href="{{ '/series/' | relative_url }}#storytelling">업무 이야기에서 서비스 경계를 어떻게 찾을까요?</a>
  </li>
  <li>
    <span>개발자의 성장</span>
    <a href="{{ '/posts/ai-gen-developer-to-architect/' | relative_url }}">AI가 코드를 짜면 개발자는 뭘 배워야 할까요?</a>
  </li>
</ul>

## 강의에서 책으로

2018년 SK와 KAIST가 함께 만든 K-MOOC ‘Cloud 기반 소프트웨어 엔지니어링’ 과정에서 마이크로서비스 설계와 구현을 강의했습니다. 이 강의를 계기로 위키북스에서 책을 써 보자는 제안을 받았습니다.

강의 때는 말로 풀어 설명하던 내용도 막상 글로 옮기려니 고치고 다듬을 게 꽤 많았습니다. 그렇게 동료들과 넷이서 쓴 책이 [『도메인 주도 설계로 시작하는 마이크로서비스 개발』](https://wikibook.co.kr/ddd-msa/)입니다. 2021년에 출간했고, [책을 쓰게 된 이야기]({{ '/portfolio/microservice_dev_using_ddd/' | relative_url }})도 블로그에 남겨 두었습니다.

## 강의와 교육
{: #teaching }

가령 주문을 받고 배송하기까지의 과정을 시스템으로 만든다면, 어디까지를 하나의 서비스로 봐야 할까요? 마이크로서비스 강의의 주제는 이런 경계를 정하고 각각의 서비스를 설계하고 구현하는 일입니다. 요즘은 AI 아키텍트를 양성하고, 개발팀이 AI를 활용해 소프트웨어를 만드는 방법도 강의합니다.

### SK AX 사내 교육

**AI Architect 육성 과정**
: 사내 아키텍트를 대상으로 기업의 업무에 AI를 적용할 때 필요한 아키텍처 설계를 강의합니다.

**AI 기반 소프트웨어 개발 방법론**
: 프로젝트에 적용하고 있는 소프트웨어 개발 방법론을 바탕으로, 개발 과정에서 AI를 활용하는 방법을 전사 정기 과정에서 강의합니다.

**Application Modernization Factory**
: 기존 애플리케이션을 클라우드 환경에 맞게 전환하는 방법을 전사 정기 과정에서 강의했습니다. 사내 Cloud Application Modernization Factory 운영도 맡았습니다.

**Cloud Application Developing**
: 클라우드 환경에서 동작하는 애플리케이션을 설계하고 개발하는 방법을 전사 과정에서 강의했습니다.

**Cloud Native Labs**
: 마이크로서비스와 애플리케이션 모델링을 맡았습니다. 업무를 서비스로 나누고 각 서비스의 구조를 모델로 표현하는 방법을 다뤘습니다.
{: .about-records }

### K-MOOC 공개 강의 · 2018~2021년

SK와 KAIST가 공동으로 개설한 **Cloud 기반 소프트웨어 엔지니어링** 묶음 과정에서 ‘마이크로서비스 설계 및 구현’을 맡았습니다. 교육부와 국가평생교육진흥원이 주관한 공개 강좌입니다.

[EduBox 강의 커리큘럼 보기]({{ site.data.projects.edubox.url }}{{ site.data.projects.edubox.links.curriculum.fragment }})

## 경력
{: #career }

### SK(주) AX · 2011년 10월~현재

**SW Architect · AI Architect**

기업의 업무 시스템을 클라우드로 옮기는 프로젝트에서 마이크로서비스 아키텍처를 설계하고 개발팀을 지원해 왔습니다. 그룹사 Microservice 마스터로 활동했고, 사내외 프로젝트에 참여해 설계와 개발을 이끌고 팀을 교육했습니다.

지금은 세 가지 일을 함께 하고 있습니다.

- **소프트웨어 개발 방법론**을 만듭니다. 클라우드 네이티브 애플리케이션을 설계하고 구현하는 절차, 개발팀이 AI를 활용하는 방법을 정리해 실제 프로젝트에 적용합니다.
- **AI 에이전트 구축**을 지원합니다. 고객사에 사업을 제안하는 단계부터 프로젝트를 수행하는 단계까지 참여합니다.
- **기업의 생성형 AI 도입**을 돕습니다. Enterprise AI TF에서 관계사와 고객사의 ChatGPT Enterprise, Claude Enterprise, Gemini Enterprise 도입을 이끌고, 구성원 교육과 변화관리를 맡고 있습니다.

### 도담시스템스 · 2003년 1월~2011년 10월

**시뮬레이터 개발팀 · 소프트웨어 개발자, 개발 리더, 프로젝트 관리자**

처음 맡은 일은 비행 시뮬레이터에서 교관이 훈련을 진행할 때 쓰는 소프트웨어를 만드는 일이었습니다. 이후 항공기에 탑재하는 임베디드 소프트웨어를 개발했고, 시뮬레이션 소프트웨어 개발을 이끄는 역할을 맡았습니다. 2010년에는 모의 훈련체계 구축 프로젝트를 총괄했습니다.

## 주요 프로젝트
{: #projects }

### SK AX · 기업 업무 시스템

아키텍트로 참여하더라도 프로젝트마다 맡은 일이 조금씩 달랐습니다. Service Flow에서는 직접 UML 모델을 그렸고, TV 플랫폼에서는 여섯 개 시스템을 담당하는 업무 리더를 겸했습니다.

**AI 기반 Digital PMO 포털**
: 아키텍트와 프로젝트 리더(PL)를 겸했습니다. 프로젝트 관리 포털의 아키텍처를 설계하고 개발 방법론을 담당했습니다.

**AI 기반 지식·기술 자산 관리 시스템**
: 프로젝트 관리자(PM)로 구축을 총괄하면서 시스템 아키텍처도 설계했습니다.

**Learning Portal**
: 학습 포털 구축 프로젝트에 아키텍트로 참여해 애플리케이션 구조를 설계했습니다.

**Next TV Platform**
: 마이크로서비스 아키텍트와 업무 PL을 겸했습니다. 마이크로서비스 아키텍처(MSA)를 적용한 시스템 3개와 클라우드 환경에 맞춰 설계한 Cloud Friendly 시스템 3개를 맡았습니다.

**Service Flow**
: 마이크로서비스 아키텍트와 UML 모델러로 참여했습니다. 서비스 구조를 설계하고 업무 흐름을 모델로 표현했습니다.

**POS Back Office**
: 매장 판매시점관리(POS) 시스템의 백오피스를 구축하는 프로젝트에서 마이크로서비스 아키텍처를 설계했습니다.

**통합영업시스템**
: 영업 업무를 통합하는 시스템의 마이크로서비스 아키텍처를 설계했습니다.
{: .about-records }

### 도담시스템스 · 시뮬레이션과 임베디드 소프트웨어

**2003년 · T-50 시뮬레이터**
: 한국형 고등훈련기 시뮬레이터의 교관 통제 소프트웨어를 개발했습니다. (방위사업청·공군)

**2005년 · UH-60P Full Flight Simulator**
: 헬기 비행 시뮬레이터의 교관 통제 소프트웨어를 개발했습니다. (방위사업청·육군)

**2007년 · 항공기 임베디드 시스템**
: 항공기용 헤드업 디스플레이(HUD) 소프트웨어를 개발했습니다. (지식경제부)

**2008년 · Lynx Full Mission Simulator**
: 해상작전헬기 시뮬레이터의 소프트웨어 개발 리더로 교관 통제, 전술 훈련, 훈련 후 검토용 소프트웨어 개발을 맡았습니다. (방위사업청·해군)

**2010년 · 해군 특수전여단 모의 훈련체계**
: 프로젝트 관리자(PM)로 모의 훈련체계 개발을 총괄했습니다. (방위사업청·해군)
{: .about-records }

[포트폴리오에서 다른 프로젝트 보기]({{ '/portfolio/' | relative_url }})

## 멘토링과 기술 자문
{: #mentoring }

2021년부터 예비 개발자들의 팀 프로젝트에 멘토로 참여해 왔습니다. 교육생들과는 프로젝트 설계를 함께 검토하고, 취업과 이직을 준비하는 분들과는 개발자로서의 진로를 함께 고민합니다.

### 프로젝트 멘토링

- **2021년** · 고용노동부와 멀티캠퍼스의 ‘4차 산업혁명 선도인력양성 융복합 프로젝트’, 한국품질재단과 부산정보산업진흥원의 ‘혁신성장 청년인재 집중양성 사업’에 프로젝트 멘토로 참여했습니다.
- **2021~2022년** · 고용노동부와 멀티캠퍼스가 진행한 ‘K-디지털 핵심 실무인재 양성사업’에서 두 해에 걸쳐 프로젝트 멘토를 맡았습니다.
- **2022년** · 한국표준협회와 한가람IT교육센터의 ‘클라우드 기반 풀스택 개발자 양성과정’에서 교육생의 프로젝트를 지도했습니다.
- **2022~2023년** · 과학기술정보통신부와 정보통신기획평가원이 주관한 ‘ICT 챌린지’에 2년 연속 멘토로 참여했습니다.
- **청년취업사관학교(SeSAC)** · ‘Cloud 주니어 엔지니어 양성과정’에서 예비 클라우드 엔지니어의 멘토를 맡았습니다.

### 취업과 이직 멘토링

성남시에서 2022년에는 **대학생 취업 멘토링**, 2023년에는 **청년 희망 멘토링**에 참여했습니다. 지금도 첫 직장을 찾거나 이직을 준비하는 개발자와 아키텍트를 대상으로 커리어 멘토링을 하고 있습니다.

### 공공 부문 기술 자문

한국지능정보사회진흥원(NIA)의 정부 클라우드·MSA 전환 사업에서 기술 적합성을 검토했습니다.

## 자격과 교육 이수
{: #qualifications }

- Certified ScrumMaster® (CSM®)
- Agile Foundations
- Cloud Computing Applications, Part 1: Cloud Systems and Infrastructure
- 워터폴에서 애자일 프로젝트 관리로의 전환

## 연락하기
{: #contact }

글을 읽다 궁금한 점이 생기면 [질문 게시판]({{ '/qna/' | relative_url }})에 남겨 주세요. 강의나 멘토링, 기술 자문을 제안하실 때는 [{{ site.social.email }}](mailto:{{ site.social.email }}) 또는 [LinkedIn](https://www.linkedin.com/in/haesiku/)으로 연락해 주세요.

</div>
