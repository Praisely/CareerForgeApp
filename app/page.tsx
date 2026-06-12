import Link from "next/link";
import { ArrowRight, BrainCircuit, FileCheck, TrendingUp } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <span className="text-2xl font-bold tracking-tight">CareerForge</span>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition text-sm"
          >
            Sign In
          </Link>
          <Link
            href="/apply"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 transition text-sm font-medium"
          >
            Apply Now
          </Link>
        </div>
      </nav>

      <section className="text-center px-8 py-24 max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold leading-tight mb-6">
          Transform Your Career with{" "}
          <span className="text-blue-400">AI-Powered</span> Coaching
        </h1>
        <p className="text-xl text-slate-300 mb-10 leading-relaxed">
          Work with expert career specialists and cutting-edge AI to position yourself
          for the role you deserve. Professional CV, LinkedIn optimisation, and
          continuous job readiness support.
        </p>
        <Link
          href="/apply"
          className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl text-lg font-semibold transition"
        >
          Start Your Transformation <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      <section className="grid md:grid-cols-3 gap-8 px-8 pb-24 max-w-6xl mx-auto">
        {[
          {
            icon: FileCheck,
            title: "Professional CV & LinkedIn",
            desc: "Expert-crafted documents that get you noticed by recruiters and hiring managers.",
          },
          {
            icon: BrainCircuit,
            title: "AI Job Assessment",
            desc: "Instantly know how well you match any job with detailed skill, experience, and certification analysis.",
          },
          {
            icon: TrendingUp,
            title: "Ongoing Career Support",
            desc: "Membership gives you unlimited assessments, coaching, and profile updates as your career grows.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur"
          >
            <Icon className="w-10 h-10 text-blue-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">{title}</h3>
            <p className="text-slate-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
