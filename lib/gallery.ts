// Photos from past meets (public/img/gallery). Supplied by the site owner, sharpened for the web.
export type Photo = { src: string; alt: string; caption: string; w: number; h: number };

const p = (name: string, w: number, h: number, alt: string, caption: string): Photo => ({ src: `/img/gallery/${name}.jpg`, w, h, alt, caption });

export const photos: Photo[] = [
  p("champions-celebrate", 1440, 1080, "Players in green celebrate with a trophy and a large prize cheque", "Champions celebrate with the trophy and prize cheque"),
  p("full-house", 1352, 908, "Stands packed with thousands of supporters", "A full house in the stands"),
  p("grand-kru-lineup", 1094, 730, "Grand Kru footballers in green kits line up for a team photo", "Grand Kru line up before kick-off"),
  p("cultural-performer", 776, 1030, "A performer in traditional dress carrying a pot on his head on the track", "Cultural performance on the track"),
  p("night-match", 1192, 670, "A stadium under floodlights at night with a crowd watching", "Under the floodlights"),
  p("margibi-celebrate", 894, 894, "Margibi kickball players raise their arms in celebration", "Margibi celebrate"),
  p("basketball-court", 740, 1080, "Basketball players in green on an indoor court with spectators", "Basketball on the big stage"),
  p("fans-in-green", 1280, 960, "Supporters dressed in green fill the stand", "Supporters in county colours"),
  p("trophies", 1196, 1800, "The kickball champions trophy and the main champions trophy with flag ribbons", "The trophies. Photo: KLA Wesley Photography"),
  p("team-lineup-yellow", 1248, 830, "A team in yellow and green kits lines up on the pitch", "Team photo on matchday"),
  p("packed-stands", 1280, 960, "Covered stands full of fans", "Every seat taken"),
  p("matchday-stands", 1478, 830, "Fans in the stands beside the running track", "Matchday at the stadium"),
  p("team-photo", 1372, 772, "A kickball team in yellow kits poses for a team photo", "Kickball squad ready to play"),
];
