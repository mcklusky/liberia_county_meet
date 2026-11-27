import { FanZone } from "@/components/fan-zone";
import { PageHead } from "@/components/site/ui";

export const metadata = { title: "Fan zone | National County Sports Meet" };

export default function FanZonePage() {
  return <>
    <PageHead title="Predict the scores" lead="Call the opening football matches before kick-off. Predictions stay on this device; there is no account or prize draw." />
    <div className="wrap pg"><FanZone /></div>
  </>;
}
