import Link from "next/link";

export const metadata = { title: "软件许可与署名" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm underline">天覆科技</Link>
      <h1 className="mt-8 text-3xl font-semibold">软件许可与署名</h1>
      <p className="mt-4 leading-7">下方提供本部署所含上游软件的原始许可证和署名文件。</p>
      <p className="mt-5 flex gap-6 underline"><a href="/licenses/LICENSE.txt">LICENSE</a><a href="/licenses/NOTICE.txt">NOTICE</a></p>
    </main>
  );
}
