export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://cv-tweak.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "CV Tweak";

export const PRICING = {
  free: { name: "Free", price: 0 },
  starter: { name: "Starter pack", price: 99, rewrites: 3 },
  pro: { name: "Job-hunt pack", price: 249, rewrites: 10 },
} as const;

// Free-tier allowances (enforced in the browser; the Anthropic spend cap is the hard limit).
export const FREE_ATS_PER_DAY = 3;
export const FREE_REWRITES = 1;
export const FREE_COACH_SESSIONS = 1;

export const PAY_LINKS = {
  starter: process.env.NEXT_PUBLIC_PAY_LINK_99 || "",
  pro: process.env.NEXT_PUBLIC_PAY_LINK_249 || "",
};
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

// Business details shown on /contact (needed for payment-gateway verification).
// Fill in address and phone before submitting to Razorpay; empty fields are hidden.
export const BUSINESS = {
  brand: SITE_NAME,
  owner: "Zereh Ventures",
  address: "",
  phone: "",
  email: CONTACT_EMAIL,
};
