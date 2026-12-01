/** Site-wide settings. Everything a visitor can see that might change lives here or in the environment. */
export const SITE = {
  name: "Visarga",
  /** Public contact address. Unset until the domain is chosen; nothing is rendered in its place. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? null,
  /** The canonical origin, for permanent links. Unset in preview; links are then relative. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "",
  /** Before launch `/` is the founding page; at launch it becomes the home page. */
  launched: process.env.NEXT_PUBLIC_LAUNCHED === "true",
  launchLabel: "Opening spring 2027",
  foundingPlaces: 200,
  /** The version shown for The Heart of Recognition. */
  version: "v0.1",
  prices: { memberYear: 80, memberMonth: 8, reducedMonth: 4, foundingYear: 60, giftYear: 80 },
} as const;

export const absolute = (path: string) => `${SITE.url}${path}`;
