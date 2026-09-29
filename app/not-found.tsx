import Link from "next/link";
import n from "./not-found.module.css";

export default function NotFound() {
  return (
    <main className={n.wrap}>
      <div className={n.sheet}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/wordmark.svg" alt="The Wedding Times" width={682} height={83} className={n.mark} />
        <p className={n.title}>This page isn&apos;t in today&apos;s edition.</p>
        <p className={n.body}>Check the link you were sent, or read the front page.</p>
        <Link href="/" className={n.button}>
          Read the front page
        </Link>
      </div>
    </main>
  );
}
