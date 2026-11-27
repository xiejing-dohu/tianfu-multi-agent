import Link from "next/link";

export const metadata = { title: "关于天覆科技工作台" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm underline">天覆科技</Link>
      <h1 className="mt-8 text-3xl font-semibold">关于天覆科技工作台</h1>
      <p className="mt-4 leading-7">团队在这里分派任务、连接智能体运行时，并在同一个工作区查看执行结果。</p>
      
    </main>
  );
}
