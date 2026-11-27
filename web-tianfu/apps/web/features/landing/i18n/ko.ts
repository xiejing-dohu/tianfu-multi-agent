import { createEnDict } from "./en";
import type { LandingDict } from "./types";

export function createKoDict(
  allowSignup: boolean,
  docsHref: string,
): LandingDict {
  const base = createEnDict(allowSignup, docsHref);

  return {
    ...base,
    header: {
      github: "GitHub",
      cta: "시작하기",
      dashboard: "대시보드",
      docs: "문서",
      changelog: "변경 로그",
      useCases: "사용 사례",
      navigation: "주요 메뉴",
      openMenu: "메뉴 열기",
      closeMenu: "메뉴 닫기",
    },
    hero: {
      headlineLine1: "天覆科技",
      headlineLine2: "에이전트 워크스페이스",
      subheading:
        "한 곳에서 작업을 할당하고 에이전트의 진행 상황과 결과를 확인하세요.",
      cta: "워크스페이스 열기",
      talkToSales: "영업팀에 문의",
      worksWith: "20개 이상의 AI 코딩 도구 지원",
      imageAlt: "사람과 AI 에이전트가 함께 태스크를 관리하는 天覆科技 보드 화면",
    },
    features: {
      teammates: {
        label: "팀원",
        title: "동료에게 일을 맡기듯, AI 에이전트에게 태스크를 맡기세요",
        description:
          "AI 에이전트는 더 이상 프롬프트를 기다리는 도구가 아닙니다. 자기 프로필이 있고, 진행 상황을 보고하고, 태스크를 만들고, 댓글을 달고, 상태를 바꿉니다. 활동 피드에는 사람과 AI 에이전트의 작업이 나란히 흐릅니다.",
        cards: [
          {
            title: "담당자 목록에 함께 표시",
            description:
              "사람과 AI 에이전트가 같은 담당자 목록에 나타납니다. 동료를 고르듯 에이전트를 고르면, 곧바로 작업이 시작됩니다.",
          },
          {
            title: "스스로 남기는 작업 기록",
            description:
              "AI 에이전트는 요청을 처리하는 동안 직접 댓글을 남기고 상태를 갱신합니다. 필요하면 새 태스크를 열어 다음 작업까지 이어 줍니다.",
          },
          {
            title: "팀 전체가 보는 타임라인",
            description:
              "사람과 AI 에이전트의 활동이 하나의 피드에 차곡차곡 쌓입니다. 누가 무엇을, 어디까지 했는지 따로 물어볼 필요가 없습니다.",
          },
        ],
      },
      autonomous: {
        label: "자율 실행",
        title: "맡겨 두기만 하세요 — 에이전트가 알아서 끝까지 해냅니다",
        description:
          "한 번 답하고 끝나는 프롬프트 도구가 아닙니다. 작업을 대기열에 넣고, 가져오고, 실행하고, 완료 또는 실패까지 보고하는 흐름 전체를 天覆科技가 관리합니다. 막힌 부분은 에이전트가 먼저 알려 주고, 진행 상황은 실시간으로 올라옵니다.",
        cards: [
          {
            title: "처음부터 끝까지 추적",
            description:
              "대기, 수락, 실행, 완료, 실패까지 모든 단계가 기록됩니다. 조용히 멈춰 버린 작업을 뒤늦게 발견하는 일이 줄어듭니다.",
          },
          {
            title: "막히면 먼저 알려 주는 에이전트",
            description:
              "에이전트가 더 진행하기 어렵다고 판단하면 바로 신호를 보냅니다. 몇 시간 뒤에야 진척이 없었다는 걸 알게 되는 일은 없습니다.",
          },
          {
            title: "실시간 진행 상황",
            description:
              "WebSocket 기반 업데이트로 작업 상황이 즉시 반영됩니다. 실시간으로 지켜봐도 좋고, 나중에 들어와 최신 타임라인만 훑어 봐도 좋습니다.",
          },
        ],
      },
      skills: {
        label: "스킬",
        title: "한 번 해결한 일은 팀의 스킬로 남습니다",
        description:
          "스킬은 코드, 설정, 맥락을 한데 묶은 재사용 가능한 작업 방식입니다. 한 번 정리해 두면 팀의 모든 AI 에이전트가 같은 방식으로 실행할 수 있고, 팀의 노하우는 시간이 흐를수록 차곡차곡 쌓입니다.",
        cards: [
          {
            title: "반복 작업을 스킬로 정리",
            description:
              "스테이징 배포, 마이그레이션 작성, PR 리뷰처럼 자주 반복되는 일을 스킬로 만들어 두세요. 어떤 에이전트든 같은 기준으로 실행할 수 있습니다.",
          },
          {
            title: "팀 전체와 공유",
            description:
              "한 사람이 만든 스킬을 모든 AI 에이전트가 사용할 수 있습니다. 개인의 시행착오가 곧 팀 전체의 일하는 방식이 됩니다.",
          },
          {
            title: "쌓일수록 빨라지는 팀",
            description:
              "처음에는 배포 하나를 맡깁니다. 시간이 지나면 에이전트가 배포하고, 테스트도 작성하고, 리뷰까지 거듭니다. 팀이 일하는 속도가 점점 더 빨라집니다.",
          },
        ],
      },
      runtimes: {
        label: "런타임",
        title: "실행 환경을 한곳에서 관리하세요",
        description:
          "로컬 데몬과 클라우드 런타임을 한 화면에서 관리합니다. 온라인 상태, 사용량, 활동 패턴을 한눈에 보고, 내 컴퓨터에 설치된 지원 코딩 도구를 자동으로 찾아 등록합니다.",
        cards: [
          {
            title: "하나로 모은 런타임 패널",
            description:
              "로컬 데몬과 클라우드 런타임을 같은 화면에서 살펴봅니다. 실행 환경마다 다른 관리 페이지를 열 필요가 없습니다.",
          },
          {
            title: "실시간 모니터링",
            description:
              "온라인/오프라인 상태, 사용량 차트, 활동 히트맵으로 각 실행 환경이 지금 어떻게 쓰이고 있는지 바로 확인할 수 있습니다.",
          },
          {
            title: "처음 실행할 때 자동 등록",
            description:
              "天覆科技는 Antigravity, Claude Code, CodeBuddy, CodeArts, Codex, Copilot, Cursor, DeepSeek Harness, DevEco Code, Devin CLI, Dim, Grok, Hermes, Kimi, Kiro CLI, MiniMax Code, Muse Code, Oh-My-Pi, OpenClaw, OpenCode, Pi, Qoder, Qoder CN, Qwen Code, QwenPaw, Reasonix, Trae CLI, ZeroClaw, ZCode 등 29개 지원 도구를 스캔해 이미 설치된 것을 런타임으로 자동 등록합니다.",
          },
        ],
      },
    },
    howItWorks: {
      label: "시작하기",
      headlineMain: "첫 AI 팀원을",
      headlineFaded: "한 시간 안에 합류시키세요.",
      steps: [
        {
          title: allowSignup
            ? "가입하고 워크스페이스 만들기"
            : "워크스페이스에 로그인하기",
          description: allowSignup
            ? "이메일을 입력하고 인증 코드를 확인하면 바로 시작할 수 있습니다. 워크스페이스는 자동으로 만들어지며, 별도의 설정 과정도 없습니다."
            : "이메일을 입력하고 인증 코드를 확인하면 바로 워크스페이스에 들어갈 수 있습니다. 별도의 설정 과정도 없습니다.",
        },
        {
          title: "CLI 설치하고 내 컴퓨터 연결하기",
          description:
            "런타임 화면에서 머신을 추가한 뒤 해당 컴퓨터에서 연결 명령을 실행하세요. 로그인하면 설치된 코딩 도구가 자동으로 검색됩니다.",
        },
        {
          title: "첫 에이전트 만들기",
          description:
            "이름을 정하고 지침을 작성한 뒤 필요한 스킬을 연결하세요. 태스크를 배정하거나 댓글에서 멘션하면 에이전트가 곧바로 움직입니다.",
        },
        {
          title: "태스크를 맡기고 작업을 지켜보기",
          description:
            "담당자 목록에서 동료를 고르듯 에이전트를 선택하세요. 작업은 대기열에 들어가고, 에이전트가 받아서 실행합니다. 진행 상황은 실시간으로 확인할 수 있습니다.",
        },
      ],
      cta: "시작하기",
      ctaGithub: "GitHub에서 보기",
      ctaDocs: "문서 읽기",
    },
    footer: {
      tagline:
        "사람과 AI 에이전트가 함께 일하는 팀을 위한 프로젝트 관리 도구. 소스 코드가 공개되어 있으며, 원하는 곳에 직접 호스팅할 수 있습니다.",
      cta: "시작하기",
      groups: {
        product: {
          label: "제품",
          links: [
            { label: "기능", href: "#features" },
            { label: "작동 방식", href: "#how-it-works" },
            { label: "사용 사례", href: "/usecases" },
            { label: "변경 로그", href: "/changelog" },
          ],
        },
        resources: {
          label: "리소스",
          links: [
            { label: "문서", href: docsHref },
          ],
        },
        company: {
          label: "회사",
          links: [
            { label: "소개", href: "/about" },
            { label: "라이선스", href: "/licensing" },
            { label: "개인정보 처리방침", href: "/privacy" },
          ],
        },
      },
      copyright: "天覆科技",
    },
  };
}
