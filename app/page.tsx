import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { signInForTests, signInWithGoogle } from "@/lib/actions/auth";
import { testLoginEnabled } from "@/lib/test-login";
import workspaceShot from "@/public/home/workspace.webp";

// The landing page: the only page, with the privacy page, that a signed-out
// visitor can see (proxy.ts). Signed-out visitors sent here from another
// page come back to it after signing in.

const ERRORS: Record<string, string> = {
  AccessDenied: "That Google account could not sign in.",
  Configuration: "Sign-in is not set up correctly on this site yet.",
};

const FEATURES = [
  {
    title: "Ed's layout, Java 25 in the browser",
    text: "The question on the left; the editor, Run and Test on the right. Your code compiles and runs on this page, with nothing to install.",
  },
  {
    title: "Graded like the real exam",
    text: "The same points per question, and hidden cases that show only pass or fail. A failed sample from the handout shows why.",
  },
  {
    title: "60-minute timer, or untimed",
    text: "Sit a whole midterm against the clock, or take your time over one question.",
  },
];

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-16">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight">sivakuCS</h1>
          <p className="max-w-2xl text-lg text-foreground/80">
            Practice CS 18000 midterms in a workspace that looks, runs and grades like the real Ed exam.
          </p>
        </div>
        <Suspense fallback={<div className="h-10" />}>
          <SignIn searchParams={searchParams} />
        </Suspense>
      </section>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="flex flex-col gap-1.5 rounded border border-line bg-surface p-4">
            <h2 className="text-sm font-semibold">{feature.title}</h2>
            <p className="text-sm text-muted">{feature.text}</p>
          </li>
        ))}
      </ul>

      <figure className="flex flex-col gap-2">
        {/* Regenerate with `npm run screenshot:home`. */}
        <Image
          src={workspaceShot}
          alt="The exam workspace: a Midterm 1 question's reference sheet and 11 of 11 test cases passed on the left, its Java solution in the editor on the right."
          sizes="(min-width: 1024px) 976px, 100vw"
          placeholder="blur"
          className="h-auto w-full rounded-md border border-line"
        />
        <figcaption className="text-xs text-muted">Midterm 1, question 9, just after pressing Test.</figcaption>
      </figure>

      <p className="text-sm text-muted">
        <Link href="/privacy" data-testid="see-what-is-stored" className="underline">
          See what is stored
        </Link>
      </p>
    </main>
  );
}

/** "/exams/cs180/samples" from Auth.js's callbackUrl (a full URL on this site), or the exam list. */
function returnPath(callbackUrl: string | string[] | undefined): string {
  if (typeof callbackUrl !== "string") return "/exams";
  try {
    const url = new URL(callbackUrl, "http://site.invalid");
    return url.pathname === "/" ? "/exams" : `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/exams";
  }
}

async function SignIn({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const [params, userId] = await Promise.all([searchParams, currentUserId()]);
  if (userId) {
    return (
      <p className="flex flex-wrap gap-3">
        <Link href="/exams" data-testid="go-to-exams" className="rounded bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-500">
          Practice exams
        </Link>
        <Link href="/attempts" className="rounded border border-line bg-surface px-4 py-2 hover:border-emerald-600">
          My attempts
        </Link>
      </p>
    );
  }

  const redirectTo = returnPath(params.callbackUrl);
  const error = typeof params.error === "string" ? (ERRORS[params.error] ?? "Sign-in did not work. Please try again.") : null;
  return (
    <div className="flex flex-col gap-3">
      {params.deleted === "1" && (
        <p data-testid="account-deleted" className="text-sm text-emerald-700 dark:text-emerald-400">
          Your account and everything stored with it have been deleted.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
      <form action={signInWithGoogle}>
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <button
          type="submit"
          data-testid="sign-in-google"
          className="rounded bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-500"
        >
          Sign in with Google
        </button>
      </form>
      {testLoginEnabled() && (
        // Browser tests only (lib/test-login.ts); never on Vercel.
        <form action={signInForTests} data-testid="test-login" className="flex gap-2 text-sm">
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <input name="name" aria-label="Test user name" placeholder="test user name" className="rounded border border-line bg-background px-2 py-1" />
          <button type="submit" className="rounded border border-line bg-surface px-3 py-1">
            Test sign-in
          </button>
        </form>
      )}
    </div>
  );
}
