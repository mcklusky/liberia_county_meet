"use client";

import { useEffect, useState } from "react";
import { fixtures, type Fixture } from "@/lib/site-data";
import { applyDemoSchedule, readDemoSchedule } from "@/lib/demo-schedule";

export function useDemoFixtures(): Fixture[] {
  const [items, setItems] = useState(fixtures);
  useEffect(() => {
    const update = () => setItems(applyDemoSchedule(fixtures, readDemoSchedule()));
    update();
    window.addEventListener("storage", update);
    window.addEventListener("lcm-demo-schedule-change", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("lcm-demo-schedule-change", update);
    };
  }, []);
  return items;
}
