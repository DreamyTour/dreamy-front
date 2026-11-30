import assert from "node:assert/strict";
import { writeFile, unlink } from "node:fs/promises";
import { chromium } from "@playwright/test";

// Exercise the real hero with fixture content without editing CMS documents.
const fixturePath = new URL("../src/pages/dev/tour-why-choose-fixture.astro", import.meta.url);
const base = process.env.TEST_BASE_URL || "http://localhost:4321";
const fixture = `---
import "@/styles/global.css";
import TourHero from "@/components/tours/TourHero.astro";
import type { Tour } from "@/types/tours";
export const prerender = false;
if (!import.meta.env.DEV) return new Response(null, { status: 404 });
const mode = Astro.url.searchParams.get("mode") ?? "short";
const lang = Astro.url.searchParams.get("lang") === "pt" ? "pt" : Astro.url.searchParams.get("lang") === "en" ? "en" : "es";
const sentence = "Descubre paisajes andinos y conoce las tradiciones de las comunidades locales durante el recorrido. ";
const richText = {
  es: "**Guías locales** [Más información](/es/contacto/) https://dreamy.tours/es/",
  en: "**Local guides** [Learn more](/plan-your-trip/) https://dreamy.tours/",
  pt: "**Guias locais** [Saiba mais](/pt/planeje-sua-viagem/) https://dreamy.tours/pt/",
}[lang];
const whyChooseTour = mode === "empty" ? "" : mode === "whitespace" ? "   " : mode === "long" ? sentence.repeat(10).slice(0, 599) + "." : mode === "markup" ? '<script>window.fixtureInjected=true</script>' : mode === "rich" ? richText + " [blocked](javascript:alert(1))" : sentence;
const tour = {
  titulo: "Lares Trek a Machu Picchu 4 Días: paisajes andinos, comunidades y aventura en una ruta con un nombre extenso",
  slug: "tour-why-choose-fixture",
  content: [{ type: "paragraph", children: [{ type: "text", text: mode === "rich" ? richText : sentence.repeat(4) }] }],
  whyChooseTour,
  categories: [],
} as unknown as Tour;
const heroImage = { src: "/dreamy-tours-web-og.jpg", width: 1260, height: 600, sizes: "100vw", alt: "Tour fixture" };
---
<html lang={lang}>
  <head><meta charset="utf-8" /><title>Tour fixture</title><meta name="robots" content="noindex,nofollow" /></head>
  <body>
    <main class="mx-auto max-w-7xl px-6">
      <TourHero tour={tour} heroImage={heroImage} lang={lang} />
    </main>
  </body>
</html>
`;

await writeFile(fixturePath, fixture, { flag: "wx" });
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.route(/(tawk\.to|googletagmanager\.com)/, (route) => route.abort());
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const mode of ["short", "long", "empty", "whitespace", "markup"]) {
      const response = await page.goto(`${base}/dev/tour-why-choose-fixture/?mode=${mode}`, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(response.status(), 200);
      const title = page.locator("#tour-why-choose-title");
      const hidden = ["empty", "whitespace"].includes(mode);
      assert.equal(await title.count(), hidden ? 0 : 1);
      if (!hidden) assert.equal(await title.textContent().then((t) => t.trim()), "¿Por qué elegir este tour?");
      const intro = await page.locator(".tour-intro-card").boundingBox();
      const contact = await page.locator(".tour-contact-card").boundingBox();
      if (width >= 1024) {
        assert.ok(Math.abs(intro.height - contact.height) < 1, `Unequal heights at ${width}px/${mode}`);
        assert.ok(Math.abs(intro.y - contact.y) < 1, "Top edges must align");
      } else {
        assert.ok(contact.y >= intro.y + intro.height, "Contact must follow the introduction on mobile");
      }
      assert.equal(await page.locator(".tour-intro-card").evaluate((n) => n.scrollHeight > n.clientHeight + 1), false);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(await page.evaluate(() => window.fixtureInjected), undefined);
      if (mode === "long") {
        assert.equal(await page.locator('[aria-labelledby="tour-why-choose-title"] p').textContent().then((t) => t.trim().length), 600);
      }
    }
    console.log(`Tour highlights: equal heights, visibility and safe text rendering OK at ${width}px`);
  }
  for (const [lang, expected, firstBenefit] of [
    ["es", "¿Por qué elegir este tour?", "Información clara sobre precios y servicios incluidos"],
    ["en", "Why choose this tour?", "Clear information on prices and included services"],
    ["pt", "Por que escolher este tour?", "Informações claras sobre preços e serviços incluídos"],
  ]) {
    await page.goto(`${base}/dev/tour-why-choose-fixture/?lang=${lang}`, { waitUntil: "domcontentloaded" });
    assert.equal(await page.locator("#tour-why-choose-title").textContent().then((t) => t.trim()), expected);
    const benefits = await page.locator(".tour-contact-card li").allTextContents();
    assert.equal(benefits.length, 7);
    assert.equal(benefits[0].trim(), firstBenefit);
    assert.equal(/instant|instantânea|instantánea/i.test(benefits.join(" ")), false);
  }
  for (const [lang, strong, link, path, url] of [
    ["es", "Guías locales", "Más información", "/es/contacto/", "https://dreamy.tours/es/"],
    ["en", "Local guides", "Learn more", "/plan-your-trip/", "https://dreamy.tours/"],
    ["pt", "Guias locais", "Saiba mais", "/pt/planeje-sua-viagem/", "https://dreamy.tours/pt/"],
  ]) {
    await page.goto(base + "/dev/tour-why-choose-fixture/?mode=rich&lang=" + lang, { waitUntil: "domcontentloaded" });
    for (const section of [".tour-intro-card > p", '[aria-labelledby="tour-why-choose-title"] p']) {
      const copy = page.locator(section);
      assert.equal(await copy.locator("strong").textContent(), strong);
      assert.equal(await copy.getByRole("link", { name: link, exact: true }).getAttribute("href"), path);
      assert.equal(await copy.getByRole("link", { name: url, exact: true }).getAttribute("href"), url);
      assert.equal(await copy.getByRole("link", { name: "blocked" }).count(), 0);
    }
  }
  console.log("Localized headings, bold text and safe links verified. No CMS documents modified.");
} finally {
  await browser?.close();
  await unlink(fixturePath);
}
