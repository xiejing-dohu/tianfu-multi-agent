import Link from "next/link";

export const metadata = { title: "联系管理员" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm underline">天覆科技</Link>
      <h1 className="mt-8 text-3xl font-semibold">联系管理员</h1>
      <p className="mt-4 leading-7">账号、工作区访问权限和运行时接入请联系本部署的管理员。</p>
      
    </main>
  );
}
