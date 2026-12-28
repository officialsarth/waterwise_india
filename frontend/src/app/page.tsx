import { Filter, GlassWater, Shirt, Thermometer } from "lucide-react";
import Link from "next/link";

import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

const COVERS = [
  {
    Icon: GlassWater,
    title: "Drinking water",
    text: "Each value is compared with the BIS IS 10500 acceptable and permissible limits, with the WHO guideline as a second reference.",
  },
  {
    Icon: Thermometer,
    title: "Kettle and geyser",
    text: "The Langelier index is worked out at 25, 60 and 100 degrees Celsius, then turned into an estimated descaling interval for each appliance.",
  },
  {
    Icon: Shirt,
    title: "Detergent",
    text: "Your hardness band tells you whether to use the standard dose or more.",
  },
  {
    Icon: Filter,
    title: "Filtration",
    text: "RO, an ion exchange softener, both, or neither, with the side effects of each spelled out.",
  },
];

const STEPS = [
  {
    title: "Enter your test values",
    text: "Take pH, TDS, hardness, iron, chloride and alkalinity from a lab report or a test kit. You do not need an account for this.",
  },
  {
    title: "Read the result",
    text: "Every result shows the formula and the assumptions behind it. If you leave out calcium hardness, the tool assumes 70 percent of total hardness and says so.",
  },
  {
    title: "Save it if you want to",
    text: "A free account lets you save samples and watch trends. Saved samples are public with their state and district, never with exact coordinates.",
  },
];

export default function HomePage() {
  return (
    <>
      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div>
          <h1 className="max-w-prose text-3xl font-bold tracking-tight sm:text-4xl">
            What your water test means for your drinking water, kettle and geyser
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted">
            Enter the numbers from a water test. You get a comparison with Indian drinking water
            limits, an estimate of how quickly scale will form, and a plain answer on whether you
            need RO, a softener, both or neither.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/analyzer" variant="accent" size="lg">
              Analyze your water
            </LinkButton>
            <LinkButton href="/public-data" variant="secondary" size="lg">
              Browse public samples
            </LinkButton>
          </div>
        </div>

        <section aria-labelledby="covers-heading" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 id="covers-heading" className="text-xl font-bold">
            What each result covers
          </h2>
          <ul className="mt-4 divide-y divide-line">
            {COVERS.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                <Icon size={24} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </Container>

      <Container className="py-6">
        <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t-2 border-primary pt-4">
              <p className="font-bold text-primary">Step {index + 1}</p>
              <h3 className="mt-1 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>

      <Container className="py-10">
        <div className="max-w-prose rounded-lg border-l-4 border-accent bg-accent-soft px-5 py-4">
          <h2 className="text-lg font-bold">Use this as guidance, not as proof of safety</h2>
          <p className="mt-2">
            The results are estimates from the values you enter. Confirm anything that affects
            health with an NABL-accredited laboratory. Read{" "}
            <Link href="/methodology" className="font-bold text-primary underline underline-offset-2">
              how the numbers are calculated
            </Link>{" "}
            and the{" "}
            <Link href="/terms" className="font-bold text-primary underline underline-offset-2">
              terms
            </Link>
            .
          </p>
        </div>
      </Container>
    </>
  );
}
