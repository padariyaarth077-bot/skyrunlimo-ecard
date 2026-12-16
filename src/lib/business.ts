export type Business = {
  name: string;
  tagline: string;
  serviceArea: string;
  description: string;
  primaryContact: { name: string; phone: string; phoneLink: string };
  secondaryContact: { name: string; phone: string; phoneLink: string };
  email: string;
  emailUrl: string;
  websiteUrl: string;
  bookingUrl: string;
  servicesUrl: string;
  fleetUrl: string;
  digitalCardUrl: string;
  googleReviewUrl: string;
  instagramUrl: string;
  facebookUrl: string;
};

export const business: Business = {
  name: "SKYRUN LIMO LLC",
  tagline: "Premium Chauffeur & Black Car Service",
  serviceArea: "Chicago, Illinois & Surrounding Suburbs",
  description:
    "Elevated transportation for airport transfers, business travel, and special occasions.",
  primaryContact: { name: "Vrund Patel", phone: "+1 224-619-2024", phoneLink: "tel:+12246192024" },
  secondaryContact: {
    name: "Nisharg Patel",
    phone: "+1 779-240-6371",
    phoneLink: "tel:+17792406371",
  },
  email: "skyrunlimo2428@gmail.com",
  emailUrl: "mailto:skyrunlimo2428@gmail.com",
  websiteUrl: "https://skyrunlimo.com/",
  bookingUrl: "https://skyrunlimo.com/book",
  servicesUrl: "https://skyrunlimo.com/services",
  fleetUrl: "https://skyrunlimo.com/fleet",
  digitalCardUrl: "https://connect.skyrunlimo.com/",
  googleReviewUrl: "",
  instagramUrl: "https://www.instagram.com/skyrun2428/",
  facebookUrl: "https://www.facebook.com/profile.php?id=61596174350461",
} as const;

const offerSetting = import.meta.env["VITE_SKYRUN_FIRST_RIDE_OFFER"];
export const liveFirstRideOffer =
  offerSetting === "1" || (import.meta.env.PROD && offerSetting === undefined);

export const firstRideOffer = {
  campaign: "first-ride",
  coupon: liveFirstRideOffer ? "SKYRUNFIRST10" : "DEMO10",
  discountPercent: 10,
} as const;
export const showFirstRideOffer = liveFirstRideOffer || import.meta.env.DEV;

export function firstRideQrUrl(origin: string) {
  const url = new URL("/", origin);
  url.searchParams.set("offer", firstRideOffer.campaign);
  return url.href;
}

export function firstRideBookingUrl() {
  const url = new URL(business.bookingUrl);
  if (import.meta.env.DEV) {
    const previewOrigin =
      import.meta.env["VITE_SKYRUN_BOOKING_PREVIEW_ORIGIN"] ||
      (liveFirstRideOffer ? "" : "http://127.0.0.1:5176");
    if (previewOrigin) {
      const origin = new URL(previewOrigin);
      url.protocol = origin.protocol;
      url.host = origin.host;
    }
    if (!liveFirstRideOffer) url.searchParams.set("preview", "qr-admin");
  }
  url.searchParams.set("source", "connect-qr");
  url.searchParams.set("coupon", firstRideOffer.coupon);
  return url.href;
}
