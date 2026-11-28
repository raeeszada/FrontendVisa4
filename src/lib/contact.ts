// Edit these with your real details. Empty values are hidden automatically on the Contact page and in the Footer.
export const CONTACT = {
  email: "",
  phone: "+44 7440 724081",
  phone2: "+971 56 273 6638",
  address: "",
  hours: "",
};

export type Office = { country: string; address: string; phone: string };

// Shown in the Footer.
export const HEAD_OFFICE: Office = {
  country: "United Arab Emirates",
  address: "Near Sharaf DG Metro Station Exit 1, Office No 602-18, 6th Floor, Dubai",
  phone: "+971 56 273 6638",
};

export const BRANCHES: Office[] = [
  { country: "United Kingdom", address: "19A Courtland Avenue, Ilford, London IG1 3DN, United Kingdom", phone: "+44 7440 724081" },
  { country: "Pakistan (Lahore)", address: "Main GT Road, Near Pakistan Mint, Lahore", phone: "+92 309 8506466" },
];