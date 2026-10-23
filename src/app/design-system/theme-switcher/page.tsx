"use client";

import { useState } from "react";
import { ThemeSwitcher, useTheme } from "@/components/ui/ThemeSwitcher";
import { ThemeId, DEFAULT_THEME } from "@/lib/config/themes";
import { DemoShell } from "../_components/DemoShell";

export default function ThemeSwitcherDemo() {
  const [current, setCurrent] = useState<ThemeId>(DEFAULT_THEME);
  const { apply } = useTheme();

  const handleChange = (id: ThemeId) => {
    setCurrent(id);
    apply(id);
  };

  return (
    <DemoShell title="ThemeSwitcher" location="ui/" description="4-theme swatch selector. Accent + surface previewed as a gradient. Supports locked themes for Basic tier.">
      <section>
        <h2 className="demo-section-title">All themes unlocked</h2>
        <div className="demo-card">
          <ThemeSwitcher current={current} onChange={handleChange} />
        </div>
      </section>

      <section>
        <h2 className="demo-section-title">Basic tier — only Warm Letters unlocked</h2>
        <div className="demo-card">
          <ThemeSwitcher
            current="warm-letters"
            onChange={() => {}}
            availableThemes={["warm-letters"]}
          />
        </div>
      </section>
    </DemoShell>
  );
}
