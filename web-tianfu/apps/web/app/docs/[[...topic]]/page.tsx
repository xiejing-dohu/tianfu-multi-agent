import Link from "next/link";

const guides = [
  { slug: "assigning-issues", title: "分派任务", body: "新建任务，填写目标和验收条件，在负责人中选择智能体。在任务动态里查看执行进度和产物。" },
  { slug: "daemon-runtimes", title: "接入运行时", body: "打开运行时页面，选择添加机器。将页面上的连接命令复制到运行 CLI 的电脑执行，等机器显示在线，再为智能体选择对应的运行时。" },
  { slug: "channels", title: "接入消息渠道", body: "进入设置中的渠道页面，选择消息平台。按提示连接机器人、指定工作区和智能体，再从该平台发送测试消息。" },
  { slug: "autopilots", title: "配置自动化", body: "选择触发方式和目标智能体，填写任务。Webhook 的事件过滤条件决定哪些事件可以触发执行。" },
  { slug: "providers", title: "选择智能体后端", body: "先在运行 CLI 的机器上登录后端。在运行时页面确认已识别该工具，再在智能体设置中选择它。" },
];

export const metadata = { title: "工作台使用指南" };

export default async function GuidePage({ params }: { params: Promise<{ topic?: string[] }> }) {
  const { topic = [] } = await params;
  const slug = topic.at(-1);
  const guide = guides.find(g => g.slug === slug)
    ?? (slug?.endsWith("bot-integration") ? guides[2] : slug === "install-agent-runtime" ? guides[1] : undefined);
  return (
    <main className="mx-auto max-w-3xl space-y-7 px-6 py-16">
      <Link href="/" className="text-sm underline">天覆科技工作台</Link>
      <h1 className="text-3xl font-semibold">{guide?.title ?? "工作台使用指南"}</h1>
      {guide ? <><p className="leading-7">{guide.body}</p><Link href="/docs" className="underline">查看全部主题</Link></> :
        <ul className="space-y-4">{guides.map(g => <li key={g.slug}><Link className="underline" href={"/docs/" + g.slug}>{g.title}</Link></li>)}</ul>}
    </main>
  );
}
