import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How to use and edit · IYF Teacher Workspace",
  description:
    "A short guide for IYF teachers and the CCL team: teach a session, edit the workspace for everyone, add people and add next year's partners.",
  robots: { index: false, follow: false },
};

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 rounded-2xl border border-black/10 bg-white p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-up-cyan">{eyebrow}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold text-up-grey">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-up-grey/90">{children}</div>
    </section>
  );
}

function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-up-cyan text-xs font-bold text-white">
            {i + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

const b = (t: string) => <b className="font-semibold text-up-grey">{t}</b>;

export default function GuidePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <span aria-hidden="true" className="block h-1 w-12 bg-up-cyan" />
      <p className="mt-4 text-sm font-medium text-up-grey/70">IYF Teacher Workspace</p>
      <h1 className="mt-1 font-display text-4xl font-semibold leading-tight text-up-grey">
        How to use and edit the workspace
      </h1>
      <p className="mt-4 text-[15px] leading-7 text-up-grey/80">
        Everything a teacher needs for Imagine Your Future lives in one place: the plan, the
        sessions, the slides with teacher notes, the student handouts, pitch practice and the
        visit day. This page shows how to teach from it, how to fix something for every teacher
        at once, and how the CCL team keeps it running next year.
      </p>

      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2 text-sm">
        {[
          ["#teach", "Teach a session"],
          ["#edit", "Edit for everyone"],
          ["#people", "Add a teacher"],
          ["#next-year", "Add next year's partners"],
          ["#owners", "For the site owner"],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rounded-full border border-black/10 bg-white px-3 py-1.5 font-medium text-up-grey hover:border-up-cyan"
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-8 space-y-6">
        <Section id="teach" eyebrow="For teachers" title="Teach a session">
          <Steps
            items={[
              <>Open the workspace and pick your project in the menu at the top left, for example {b("Grade 8 · Wayfair")}. The site remembers your choice on that computer.</>,
              <>The home page shows the next session on your calendar. Click {b("Start session")} for the plan, the agenda and the materials.</>,
              <>Click {b("Slides and notes")} to teach. {b("Present (hide notes)")} hides the teacher notes so the projector shows only the slides.</>,
              <>Open {b("Handouts")} and click {b("Export to Word")} for one session, or {b("Export all")} for the whole student packet. The file opens in Word, Google Docs or Pages and prints one handout per page.</>,
              <>Spot a problem you do not want to fix yourself? Click {b("Spot something off?")} at the bottom of the menu and leave a note for the CCL team.</>,
            ]}
          />
          <p>The workspace runs in any current browser on a laptop, tablet, phone or classroom projector. Nothing to install.</p>
        </Section>

        <Section id="edit" eyebrow="For teachers" title="Fix something for every teacher">
          <Steps
            items={[
              <>Editing is already on (the top right reads {b("Editing is on")}). Every heading, sentence, slide bullet and handout prompt can be changed in place.</>,
              <>Click into the text, type your change and click away. The {b("Save")} button turns on.</>,
              <>Click {b("Save")}. The first time you save on a computer, the site asks for the {b("IYF teacher code")}. Enter it once and that computer remembers it.</>,
              <>A message confirms {b("Changes saved for everyone")}. Every teacher who opens or reloads the project now sees your version.</>,
            ]}
          />
          <p>
            {b("Two teachers, one project.")} If someone else saved the same project after you opened
            it, the site stops and asks before anything is replaced. Choose OK to keep your version or
            Cancel to keep theirs, then reload to see what they changed.
          </p>
          <p>
            {b("Made a mistake?")} Every save is kept as a dated backup. Ask the site owner to restore
            an earlier version (see below).
          </p>
          <p>
            Edits save one whole project at a time, so fixing a Grade 6 BCG slide never touches Grade
            8. The teacher code is never shown on this page. Ask the CCL team for it.
          </p>
        </Section>

        <Section id="people" eyebrow="For the CCL team" title="Add a teacher or a coach">
          <p>Teachers do not need an account. To bring someone in:</p>
          <Steps
            items={[
              <>Send them the workspace link.</>,
              <>Tell them the teacher code in person or by a direct message, never in a group email. Anyone with the link can read the workspace, and only people with the code can save changes.</>,
              <>Point them to this page with the {b("How to use and edit")} link in the menu.</>,
            ]}
          />
          <p>
            {b("To change the code")} (for example at the start of a new school year), the site owner
            follows the steps in the owner section. Every computer is asked for the new code the next
            time it saves.
          </p>
        </Section>

        <Section id="next-year" eyebrow="For the CCL team" title="Add next year's partners">
          <Steps
            items={[
              <>Click {b("New project")} in the menu.</>,
              <>Pick the grade, name the company, add how to say it, and answer the three questions: the real problem, who it affects, and what teams hand the company at the visit.</>,
              <>Tick the subjects to connect and click {b("Build and save the kit")}. The plan, sessions, slides, handouts and pitch template appear for every teacher.</>,
              <>Open the new project and edit anything that needs the partner&apos;s real details, such as the one-pager, the visit date and the visit-day agenda. Save when done.</>,
            ]}
          />
          <p>
            Projects that are not running this year can stay as they are. Teachers simply pick the
            project for the company their homeroom visits.
          </p>
        </Section>

        <Section id="owners" eyebrow="For the site owner" title="Running the site">
          <p>
            The site has three parts, and each has a free plan that covers a school program of this
            size.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>{b("Vercel")} hosts the website, the address and the shared storage where teacher edits are saved (a private Vercel Blob store).</li>
            <li>{b("GitHub")} holds the site&apos;s files. A change there is how the layout or features change. Content changes never need it, since teachers edit content in the browser.</li>
            <li>{b("The teacher code")} is a setting in Vercel called EDIT_CODE.</li>
          </ul>
          <h3 className="pt-2 font-display text-lg font-semibold text-up-grey">Change the teacher code</h3>
          <Steps
            items={[
              <>In Vercel, open the {b("iyf-workspace")} project, then {b("Settings")}, then {b("Environment Variables")}.</>,
              <>Edit {b("EDIT_CODE")}, enter the new code and save.</>,
              <>Open {b("Deployments")}, click the three dots on the newest one and choose {b("Redeploy")}. The new code works in about a minute.</>,
            ]}
          />
          <h3 className="pt-2 font-display text-lg font-semibold text-up-grey">Restore an earlier version of a project</h3>
          <Steps
            items={[
              <>In Vercel, open {b("Storage")}, then the blob store {b("iyf-shared-edits")}.</>,
              <>Open the folder {b("history")}, then the project, for example {b("projects/wayfair-8")}. Each file is one save, named by date and time.</>,
              <>Download the version you want and upload it in place of {b("db/projects/wayfair-8.json")} with the same name. To return a project to its original plan, delete that one file instead.</>,
            ]}
          />
          <h3 className="pt-2 font-display text-lg font-semibold text-up-grey">Give someone else access to Vercel or GitHub</h3>
          <p>
            Only the person who changes the site itself needs this. On GitHub, add them as a
            collaborator on the repository (free). On Vercel, a free account belongs to one person,
            and adding more people with dashboard access needs the Pro plan, which charges per
            member. Most schools keep one owner and give teachers only the code.
          </p>
        </Section>
      </div>

      <p className="mt-10 text-sm text-up-grey/70">
        <Link href="/" className="font-semibold text-up-grey underline decoration-up-cyan underline-offset-4">
          Back to the workspace
        </Link>
      </p>
    </main>
  );
}
