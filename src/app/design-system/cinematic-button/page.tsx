"use client";

import { CinematicButton } from "@/components/ui/CinematicButton";
import { DemoShell } from "../_components/DemoShell";

export default function CinematicButtonDemo() {
  return (
    <DemoShell title="CinematicButton" location="ui/" description="Three variants × three sizes. Uses theme accent CSS variables. No linear transitions.">

      <section>
        <h2 className="demo-section-title">Primary</h2>
        <div className="demo-row">
          <CinematicButton size="sm">Small</CinematicButton>
          <CinematicButton size="md">Create their surprise</CinematicButton>
          <CinematicButton size="lg">Make it unforgettable</CinematicButton>
        </div>
        <div className="demo-row">
          <CinematicButton size="md" disabled>Disabled</CinematicButton>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Ghost</h2>
        <div className="demo-row">
          <CinematicButton variant="ghost" size="sm">Start with Basic</CinematicButton>
          <CinematicButton variant="ghost" size="md">Change plan</CinematicButton>
          <CinematicButton variant="ghost" size="lg">Preview gift</CinematicButton>
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Text</h2>
        <div className="demo-row">
          <CinematicButton variant="text" size="sm">Skip for now</CinematicButton>
          <CinematicButton variant="text" size="md">Celebrate again</CinematicButton>
        </div>
      </section>
    </DemoShell>
  );
}
