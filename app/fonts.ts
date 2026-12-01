import localFont from "next/font/local";

export const inter = localFont({
  src: [
    { path: "./fonts/inter_24pt-thin.ttf", weight: "100", style: "normal" },
    { path: "./fonts/inter_24pt-thinitalic.ttf", weight: "100", style: "italic" },
    { path: "./fonts/inter_24pt-extralight.ttf", weight: "200", style: "normal" },
    { path: "./fonts/inter_24pt-extralightitalic.ttf", weight: "200", style: "italic" },
    { path: "./fonts/inter_24pt-light.ttf", weight: "300", style: "normal" },
    { path: "./fonts/inter_24pt-lightitalic.ttf", weight: "300", style: "italic" },
    { path: "./fonts/inter_24pt-regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/inter_24pt-italic.ttf", weight: "400", style: "italic" },
    { path: "./fonts/inter_24pt-medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/inter_24pt-mediumitalic.ttf", weight: "500", style: "italic" },
    { path: "./fonts/inter_24pt-semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/inter_24pt-semibolditalic.ttf", weight: "600", style: "italic" },
    { path: "./fonts/inter_24pt-bold.ttf", weight: "700", style: "normal" },
    { path: "./fonts/inter_24pt-bolditalic.ttf", weight: "700", style: "italic" },
    { path: "./fonts/inter_24pt-extrabold.ttf", weight: "800", style: "normal" },
    { path: "./fonts/inter_24pt-extrabolditalic.ttf", weight: "800", style: "italic" },
    { path: "./fonts/inter_24pt-black.ttf", weight: "900", style: "normal" },
    { path: "./fonts/inter_24pt-blackitalic.ttf", weight: "900", style: "italic" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const plusJakarta = localFont({
  src: [
    { path: "./fonts/plusjakartasans-extralight.ttf", weight: "200", style: "normal" },
    { path: "./fonts/plusjakartasans-extralightitalic.ttf", weight: "200", style: "italic" },
    { path: "./fonts/plusjakartasans-light.ttf", weight: "300", style: "normal" },
    { path: "./fonts/plusjakartasans-lightitalic.ttf", weight: "300", style: "italic" },
    { path: "./fonts/plusjakartasans-regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/plusjakartasans-italic.ttf", weight: "400", style: "italic" },
    { path: "./fonts/plusjakartasans-medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/plusjakartasans-mediumitalic.ttf", weight: "500", style: "italic" },
    { path: "./fonts/plusjakartasans-semibold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/plusjakartasans-semibolditalic.ttf", weight: "600", style: "italic" },
    { path: "./fonts/plusjakartasans-bold.ttf", weight: "700", style: "normal" },
    { path: "./fonts/plusjakartasans-bolditalic.ttf", weight: "700", style: "italic" },
    { path: "./fonts/plusjakartasans-extrabold.ttf", weight: "800", style: "normal" },
    { path: "./fonts/plusjakartasans-extrabolditalic.ttf", weight: "800", style: "italic" },
  ],
  variable: "--font-plus-jakarta",
  display: "swap",
});
