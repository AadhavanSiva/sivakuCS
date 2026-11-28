import Link from "next/link";
import { Suspense } from "react";
import { currentSession } from "@/auth";
import { SignOutButton } from "./SignOutButton";

/** A toolbar link, styled like the exam workspace's top bar. */
const NAV_LINK = "rounded px-2 py-1 text-foreground/80 hover:bg-foreground/10 hover:text-foreground";

/** The bar above the exam list, My attempts, Progress and the privacy page. */
export function SiteHeader() {
  return (
    <header className="shrink-0 border-b border-line bg-surface">
      <div className="mx-auto flex h-11 w-full max-w-3xl items-center justify-between gap-4 px-4 text-sm sm:px-6">
        <Link href="/" className="-ml-2 rounded px-2 py-1 font-semibold hover:bg-foreground/10">
          sivakuCS
        </Link>
        {/* Who is signed in is per request; the rest of the page can be static. */}
        <Suspense fallback={null}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}

async function UserNav() {
  const session = await currentSession();
  if (!session?.user?.id) {
    return (
      <Link href="/" className={NAV_LINK}>
        Sign in
      </Link>
    );
  }
  return (
    <nav className="-mr-2 flex items-center gap-1">
      <Link href="/exams" className={NAV_LINK}>
        Exams
      </Link>
      <Link href="/attempts" data-testid="nav-attempts" className={NAV_LINK}>
        My attempts
      </Link>
      <Link href="/progress" data-testid="nav-progress" className={NAV_LINK}>
        Progress
      </Link>
      <span
        data-testid="signed-in-as"
        className="ml-2 hidden max-w-48 truncate border-l border-line pl-3 text-muted sm:inline"
        title={session.user.email ?? ""}
      >
        {session.user.name ?? session.user.email}
      </span>
      <SignOutButton className={NAV_LINK} />
    </nav>
  );
}
