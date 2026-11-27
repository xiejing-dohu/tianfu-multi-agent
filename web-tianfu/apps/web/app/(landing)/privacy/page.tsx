import Link from "next/link";

export const metadata = { title: "数据与隐私" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm underline">天覆科技</Link>
      <h1 className="mt-8 text-3xl font-semibold">数据与隐私</h1>
      <p className="mt-4 leading-7">本工作台使用本地部署。智能体执行任务时，所选模型和工具会接收完成任务所需的数据。具体的访问权限与保留期限请向工作区管理员确认。</p>
      
    </main>
  );
}
