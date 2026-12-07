import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <section className="not-found-card">
        <span className="not-found-code">404</span>
        <div className="not-found-mark" aria-hidden="true">香</div>
        <h1>找不到這個頁面</h1>
        <p>這個連結可能已失效，或頁面尚未建立。你可以回到芳香照護首頁繼續操作。</p>
        <Link href="/">返回首頁</Link>
      </section>
    </main>
  );
}
