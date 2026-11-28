import type { Metadata } from "next";
import { Suspense } from "react";
import { currentUserId } from "@/auth";
import { DeleteAccount } from "@/components/DeleteAccount";
import { SiteHeader } from "@/components/SiteHeader";
import { OWNER_CAN_SEE } from "@/lib/privacy";

export const metadata: Metadata = { title: "Privacy · sivakuCS" };

// Exactly what is stored; keep in step with db/schema.sql.
export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-6 leading-relaxed">
        <h1 className="text-2xl font-semibold">Privacy</h1>
        <p>
          sivakuCS stores only what it needs to save your practice and report on it: no analytics, no advertising, and
          nothing is shared or sold.
        </p>
        <p data-testid="owner-can-see" className="rounded border border-line bg-surface px-4 py-3 font-medium">
          {OWNER_CAN_SEE}
        </p>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">What is stored in your account</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Your account:</strong> the id number Google gives your Google account, your name and email address
              as Google gives them (updated each time you sign in), when you first signed in, and when you last used the site
              while signed in (to the hour). Not your photo.
            </li>
            <li>
              <strong>Your attempts:</strong> for each exam you start, which exam, when you started and submitted,
              whether it was timed, whether it was submitted automatically when time ran out, and your score.
            </li>
            <li>
              <strong>Your results:</strong> for each question in an attempt, your points and which test cases passed or
              failed. Each Test or Submit replaces the previous result; there is no history.
            </li>
            <li>
              <strong>How each question went:</strong> for each question in an attempt, a summary sent with Test and
              Submit: your active time on it, how many times you pressed Run and Test, how much active time it took
              before every test passed, which version of the question you had, and whether you had submitted it in an
              earlier attempt. Active time counts only while the editor or console has focus, the tab is visible, and you
              typed or clicked there in the last 60 seconds. What you type is never recorded, only these totals.
            </li>
            <li>
              <strong>Your code:</strong> for each question, only the last code you sent with Test or Submit. Each one
              replaces the previous; earlier versions are not kept.
            </li>
            <li>
              <strong>Your goals:</strong> for each exam you set a goal for, the target score, when you first set it, and
              when the Progress page first showed it reached (so the celebration plays once). Changing a goal replaces it.
              The readiness meter itself is worked out from your results each time and is not stored.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">What stays in your browser</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              The code you are writing, until you press Test or Submit, your timer, and the running totals above, kept in
              your browser&apos;s local storage so a refresh loses nothing. Signing out clears it from the browser.
            </li>
            <li>
              A sign-in cookie, encrypted, holding your name and email address from Google so the site can show who is
              signed in. Signing out removes it.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">What is not stored</h2>
          <p>
            Program output, compiler messages, and the code you type but never Test or Submit. Your Java runs in your
            own browser, so your code is not sent anywhere to be run.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Services involved</h2>
          <p>
            Google handles signing in. The site is hosted on Vercel and the database on Neon; like any host, they may
            keep short-lived technical logs, such as request logs, under their own policies. The Java runtime (CheerpJ)
            is downloaded from Leaning Technologies&apos; servers when an exam opens. The site&apos;s owner can see the
            database: your name, email, scores and submitted code, as above. Other students never see any of it.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Deleting your data</h2>
          <p>
            Deleting your account removes your account (with your name and email), attempts, results, time summaries,
            goals and code straight away.
          </p>
          <Suspense fallback={null}>
            <DeleteIfSignedIn />
          </Suspense>
        </section>
      </main>
    </>
  );
}

async function DeleteIfSignedIn() {
  const userId = await currentUserId();
  if (!userId) return <p className="text-sm text-neutral-500">Sign in to delete your account.</p>;
  return <DeleteAccount />;
}
