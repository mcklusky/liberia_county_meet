import { AnnouncementManager } from "@/components/announcement-manager";

export default function AnnouncementsAdminPage() {
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">PUBLIC INFORMATION</div><h1>Announcements</h1><p className="intro-copy">Prepare schedule notices and competition updates for a browser-only preview.</p></div></div><div className="admin-notice"><b>Local preview only</b><span>Organizer sign-off and official publication are not configured. Preview announcements are clearly labeled on the public news page.</span></div><AnnouncementManager /></div>;
}
