import Link from "next/link";

export const metadata = { title: "本地版本记录" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm underline">天覆科技</Link>
      <h1 className="mt-8 text-3xl font-semibold">本地版本记录</h1>
      <p className="mt-4 leading-7">本次前端更新统一了天覆科技名称与图标，并调整了工作台的配色。</p>
      
    </main>
  );
}
