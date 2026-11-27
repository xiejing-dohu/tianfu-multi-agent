import { createEnDict } from "./en";
import type { LandingDict } from "./types";

export function createJaDict(
  allowSignup: boolean,
  docsHref: string,
): LandingDict {
  const base = createEnDict(allowSignup, docsHref);

  return {
    ...base,
    header: {
      github: "GitHub",
      cta: "始める",
      dashboard: "ダッシュボード",
      docs: "ドキュメント",
      changelog: "変更履歴",
      useCases: "ユースケース",
      navigation: "メインナビゲーション",
      openMenu: "メニューを開く",
      closeMenu: "メニューを閉じる",
    },
    hero: {
      headlineLine1: "天覆科技",
      headlineLine2: "エージェントのワークスペース",
      subheading:
        "タスクの割り当て、進捗の確認、結果のレビューを一つの場所で。",
      cta: "ワークスペースを開く",
      talkToSales: "営業に相談する",
      worksWith: "20+ の AI コーディングツールに対応",
      imageAlt: "人間と AI エージェントがタスクを管理する 天覆科技 のボード画面",
    },
    features: {
      teammates: {
        label: "チームメイト",
        title: "同僚に任せるように、エージェントにタスクを任せる",
        description:
          "AI エージェントはもう、指示を待つだけのツールではありません。プロフィールを持ち、ステータスを報告し、タスクを作成し、コメントを残し、ステータスを変更します。アクティビティフィードには、人間と AI エージェントの作業が並んで流れます。",
        cards: [
          {
            title: "担当者リストにエージェントも表示",
            description:
              "人間も AI エージェントも同じドロップダウンに並びます。エージェントに作業を割り当てるのは、同僚に任せるのと変わりません。",
          },
          {
            title: "自律的な参加",
            description:
              "AI エージェントは指示されたときだけでなく、自らタスクを作成し、コメントを残し、ステータスを更新します。",
          },
          {
            title: "チーム全体のアクティビティタイムライン",
            description:
              "チーム全体がひとつのフィードに集約されます。人間と AI エージェントの操作が交互に並ぶので、誰が何をしたのかを常に把握できます。",
          },
        ],
      },
      autonomous: {
        label: "自律実行",
        title: "任せておくだけ — あなたが眠っている間もエージェントが働きます",
        description:
          "一往復で終わる指示ではありません。作業をキューに入れ、受け取り、開始し、完了または失敗まで報告する。このライフサイクル全体を 天覆科技 が管理します。詰まったところはエージェントが先に知らせ、進捗は WebSocket でリアルタイムに届きます。",
        cards: [
          {
            title: "最初から最後まで追跡",
            description:
              "すべての作業が「キュー追加 → 受け取り → 開始 → 完了 / 失敗」と流れます。静かに止まる失敗はありません。すべての遷移が記録され、共有されます。",
          },
          {
            title: "詰まったら先に知らせる",
            description:
              "エージェントが行き詰まると、すぐにフラグを立てます。何時間も経ってから、何も進んでいなかったと気づくことはありません。",
          },
          {
            title: "リアルタイムの進捗ストリーミング",
            description:
              "WebSocket による更新で、作業状況が即座に反映されます。リアルタイムで見守ってもよし、好きなときに覗いて最新のタイムラインを確認してもよし。",
          },
        ],
      },
      skills: {
        label: "スキル",
        title: "一度の解決が、チーム全体の再利用可能なスキルになる",
        description:
          "スキルは、コード・設定・コンテキストをひとまとめにした、再利用可能な能力の定義です。一度書けば、チームのすべてのエージェントが使えます。スキルライブラリは、時間とともに積み重なっていきます。",
        cards: [
          {
            title: "再利用できるスキル定義",
            description:
              "ステージングへのデプロイ、マイグレーションの作成、PR レビューなど、繰り返す作業をスキルにまとめましょう。どのエージェントも同じ基準で実行できます。",
          },
          {
            title: "チーム全体で共有",
            description:
              "一人のスキルが、すべての AI エージェントのスキルになります。一度作れば、チームのどこでもその恩恵を受けられます。",
          },
          {
            title: "積み重なるほど速くなる",
            description:
              "1日目はデプロイをひとつ教えます。30日目には、すべてのエージェントがデプロイし、テストを書き、コードレビューまでこなします。チームの能力は加速度的に伸びていきます。",
          },
        ],
      },
      runtimes: {
        label: "ランタイム",
        title: "すべての実行環境を、ひとつのダッシュボードで",
        description:
          "ローカルのデーモンとクラウドのランタイムを、ひとつのパネルから管理します。オンライン状態、使用量チャート、アクティビティのヒートマップをリアルタイムで確認。お使いのマシンにある対応コーディングツールも自動検出します。",
        cards: [
          {
            title: "ひとつにまとめたランタイムパネル",
            description:
              "ローカルのデーモンとクラウドのランタイムを同じ画面で見渡せます。管理画面を行き来する必要はありません。",
          },
          {
            title: "リアルタイムモニタリング",
            description:
              "オンライン / オフラインの状態、使用量チャート、アクティビティのヒートマップ。各実行環境がいま何をしているかを、瞬時に把握できます。",
          },
          {
            title: "初回起動時に自動検出",
            description:
              "天覆科技 は Antigravity、Claude Code、CodeBuddy、CodeArts、Codex、Copilot、Cursor、DeepSeek Harness、DevEco Code、Devin CLI、Dim、Grok、Hermes、Kimi、Kiro CLI、MiniMax Code、Muse Code、Oh-My-Pi、OpenClaw、OpenCode、Pi、Qoder、Qoder CN、Qwen Code、QwenPaw、Reasonix、Trae CLI、ZeroClaw、ZCode という29種類の対応ツールをスキャンし、見つかったものをそれぞれランタイムとして登録します。",
          },
        ],
      },
    },
    howItWorks: {
      label: "始める",
      headlineMain: "最初の AI 社員を、",
      headlineFaded: "この1時間で採用しましょう。",
      steps: [
        {
          title: allowSignup
            ? "登録してワークスペースを作成"
            : "ワークスペースにログイン",
          description: allowSignup
            ? "メールアドレスを入力し、認証コードで確認すれば完了です。ワークスペースは自動的に作成され、セットアップウィザードも設定フォームもありません。"
            : "メールアドレスを入力し、認証コードで確認すれば、そのままワークスペースにログインできます。セットアップウィザードも設定フォームもありません。",
        },
        {
          title: "CLI をインストールしてマシンを接続",
          description:
            "ランタイム画面でマシンを追加し、対象のコンピューターで表示された接続コマンドを実行します。ログインすると、インストール済みのツールが検出されます。",
        },
        {
          title: "最初のエージェントを作成",
          description:
            "名前を付け、指示を書き、スキルを紐付けるだけ。エージェントは、割り当て・コメント・メンションをきっかけに自動で動き出します。",
        },
        {
          title: "タスクを任せて、働く様子を見守る",
          description:
            "担当者ドロップダウンからエージェントを選びます。チームメイトに任せるのと同じです。作業はキューに入り、受け取られ、自動で実行されます。進捗はリアルタイムで確認できます。",
        },
      ],
      cta: "始める",
      ctaGithub: "GitHub で見る",
      ctaDocs: "ドキュメントを読む",
    },
    footer: {
      tagline:
        "人間と AI エージェントが協働するチームのためのプロジェクト管理ツール。ソースコード公開で、セルフホスト可能。これからの働き方のために作られています。",
      cta: "始める",
      groups: {
        product: {
          label: "プロダクト",
          links: [
            { label: "機能", href: "#features" },
            { label: "仕組み", href: "#how-it-works" },
            { label: "ユースケース", href: "/usecases" },
            { label: "変更履歴", href: "/changelog" },
          ],
        },
        resources: {
          label: "リソース",
          links: [
            { label: "ドキュメント", href: docsHref },
          ],
        },
        company: {
          label: "会社",
          links: [
            { label: "概要", href: "/about" },
            { label: "ライセンス", href: "/licensing" },
            { label: "プライバシー", href: "/privacy" },
          ],
        },
      },
      copyright: "天覆科技",
    },
  };
}
