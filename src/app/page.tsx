import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-6 py-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Real problems. Solved together.</h1>
      <p className="text-lg opacity-80">
        Share problems you face, find people who face them too, and team up to solve them.
      </p>
      <Link
        href="/sign-in"
        className="inline-block rounded-full bg-foreground px-6 py-3 font-medium text-background"
      >
        Get started
      </Link>
    </section>
  );
}
