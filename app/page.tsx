import { IntelFeed } from "@/components/IntelFeed";
import { ModOptionsPanel } from "@/components/ModOptionsPanel";
import { SimulationCanvas } from "@/components/SimulationCanvas";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-12">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900/60 via-slate-900/40 to-slate-800/40 p-10 ring-1 ring-slate-800/80">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm uppercase tracking-[0.4em] text-skyline-300/80">
            <span>Skyline Labs</span>
            <span className="text-slate-600">{"//"}</span>
            <span>SmartTeammates</span>
          </div>
          <h1 className="text-4xl font-semibold text-slate-100 md:text-5xl">SmartTeammates Mod Directive</h1>
          <p className="max-w-2xl text-sm text-slate-300">
            Skyline&apos;s SmartTeammates deploys battlefield-aware synthetic allies that coordinate, prioritize, and execute with surgical
            precision. Adjust combat heuristics live, observe squad reasoning, and fine-tune their tactical personality.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[360px,minmax(0,1fr)]">
        <ModOptionsPanel />
        <SimulationCanvas />
      </section>

      <section>
        <IntelFeed />
      </section>
    </main>
  );
}
