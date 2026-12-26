// Codex: change identity, imagery, featured work and design copy here.
export const site = {
  title: "Trevor Brown — Music & Sound",
  name: "Trevor Brown",
  tagline:
    "Multi-Instrumentalist – Composer – Sound Designer – Musical Director",
  hero: "/wp-content/uploads/2018/03/cropped-TREV-PALERMO-sml.jpg",
  portrait: "/wp-content/uploads/2018/03/TREV-BEGA.jpg",
  email: "electricbrown@gmail.com",
};

export const featuredProjects = [
  "/le-velo-de-disco/",
  "/szinata/",
  "/dronescapes/",
  "/sydney-improvisers-composers-kollektiv-orchestra/",
  "/i-sognaturi/",
  "/monas-trees/",
  "/the-gypsy-dub-sound-system/",
  "/moving-natural-history-museums/",
];

const live = new Set([
  "/dronescapes/",
  "/sydney-improvisers-composers-kollektiv-orchestra/",
  "/i-sognaturi/",
  "/the-gypsy-dub-sound-system/",
  "/waiting-for-guinness/",
  "/quator-de-la-fin-du-sens/",
]);
const installations = new Set([
  "/monas-trees/",
  "/marta-ferracin-installations/",
  "/i-am-phytoplankton/",
]);
export function projectCategory(entry: {
  data: { permalink: string; category?: string };
}) {
  return (
    entry.data.category ||
    (live.has(entry.data.permalink)
      ? "Live projects"
      : installations.has(entry.data.permalink)
        ? "Installations"
        : "Composition & sound")
  );
}

// Use project-specific archive images; unillustrated work gets a graphic treatment.
const cardImages: Record<string, string> = {
  "/le-velo-de-disco/": "/media/le-velo-de-disco/trevor-at-the-decks.jpg",
  "/waiting-for-guinness/": "/wp-content/uploads/2018/03/wfg-backlane.jpg",
  "/societas-raffaello-sanzio-jack-and-the-beanstalk/":
    "/wp-content/uploads/2018/07/jack-cover.png",
  "/sydney-improvisers-composers-kollektiv-orchestra/":
    "/wp-content/uploads/2019/12/sickorchestra.jpg",
};
export function projectImage(entry: {
  data: { permalink: string; image?: string };
}) {
  return cardImages[entry.data.permalink] || entry.data.image;
}
