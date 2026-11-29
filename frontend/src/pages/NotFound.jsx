import { PageHero } from "@/components/site/Sections";
import { Pill } from "@/components/site/Pill";

export default function NotFound() {
  return (
    <PageHero eyebrow="404" lines={[["Lost in"], [{ it: "transit." }]]} sub="That page doesn't exist, but the work does." testId="not-found">
      <div className="mt-9 flex justify-center">
        <Pill to="/" testId="not-found-home-button">Back home</Pill>
      </div>
    </PageHero>
  );
}
