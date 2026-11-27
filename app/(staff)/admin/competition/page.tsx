import { CompetitionDraft } from "@/components/competition-draft";

export default function CompetitionAdminPage() {
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">COMPETITION SETUP</div><h1>Competition settings</h1><p className="intro-copy">Configure a local competition draft for organizer review.</p></div></div><CompetitionDraft /></div>;
}
