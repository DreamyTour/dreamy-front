import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { chromium, expect } from "@playwright/test";

const build = resolve(process.env.BLOG_BUILD_DIR ?? "dist");
const client = resolve(build, "client");
const routes = JSON.parse(
	await readFile(resolve(build, "localized-route-map.json"), "utf8"),
);
const mime = {
	".css": "text/css",
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".json": "application/json",
	".svg": "image/svg+xml",
	".woff2": "font/woff2",
};
const server = createServer(async (request, response) => {
	try {
		const { pathname } = new URL(request.url, "http://localhost");
		const path = decodeURIComponent(pathname);
		const file = resolve(client, "." + (path.endsWith("/") ? path + "index.html" : path));
		if (!file.startsWith(client + sep)) throw Error("Invalid path");
		const body = await readFile(file);
		response.setHeader("Content-Type", mime[extname(file)] ?? "application/octet-stream");
		response.end(body);
	} catch {
		response.writeHead(404).end();
	}
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
try {
	browser = await chromium.launch();
	for (const [lang, query, clear, unavailable] of [
		["es", "Cusco", "Limpiar búsqueda", "No pudimos cargar la búsqueda"],
		["en", "Cusco", "Clear search", "We couldn’t load the search"],
		["pt", "Cusco", "Limpar pesquisa", "Não foi possível carregar a pesquisa"],
	]) {
		const context = await browser.newContext({ viewport: { width: 390, height: 840 } });
		await context.route("**/*", (route) =>
			new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
		);
		const page = await context.newPage();
		const indexPath = "/blog-search-index/" + lang + ".json";
		const indexUrls = [];
		page.on("request", (request) => {
			const { pathname } = new URL(request.url());
			if (pathname.startsWith("/blog-search-index/")) indexUrls.push(pathname);
		});
		const prefix = (lang === "en" ? "" : "/" + lang) + "/blog/";
		const routeFor = (kind) => Object.entries(routes.documents)
			.find(([id, translations]) => id.startsWith(kind + ":") && translations[lang])[1][lang].slug;
		const index = JSON.parse(await readFile(resolve(client, "." + indexPath), "utf8"));
		assert(index.length > 10);
		const normalize = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
		const matches = index.filter((item) => normalize(
			[item.title, item.excerpt, item.searchText, ...item.categories].join(" "),
		).includes(normalize(query)));
		assert(matches.length > 9);

		const printContext = await browser.newContext({ javaScriptEnabled: false });
		await printContext.route("**/*", (route) =>
			new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
		);
		const printPage = await printContext.newPage();
		await printPage.emulateMedia({ media: "print" });
		await printPage.goto(origin + prefix + routeFor("post") + "/");
		await expect(printPage.locator("#blog-post-default-content")).toBeVisible();
		await printContext.close();

		for (const [kind, slug] of [["post", routeFor("post")], ["index", ""], ["category", routeFor("category")]]) {
			indexUrls.length = 0;
			const path = prefix + (slug ? slug + "/" : "");
			const response = await page.goto(origin + path);
			assert.equal(response.status(), 200, path);
			const search = page.locator('astro-island[component-url*="BlogSearch"]');
			await expect(search).not.toHaveAttribute("ssr", "");
			assert.deepEqual(indexUrls, []);
			assert.equal(Object.hasOwn(JSON.parse(await search.getAttribute("props")), "items"), false);

			if (kind === "post") {
				await page.emulateMedia({ media: "print" });
				await expect(page.locator("main h1").first()).toBeVisible();
				await expect(page.locator("#blog-post-default-content")).toBeVisible();
				assert.deepEqual(indexUrls, []);
				await page.emulateMedia({ media: "screen" });
				const failIndex = (route) => route.fulfill({ status: 503 });
				await page.route("**" + indexPath, failIndex);
				const input = search.getByRole("searchbox");
				await input.fill(query);
				await input.press("Enter");
				await expect(search.getByRole("status")).toContainText(unavailable);
				await expect(page.locator("#blog-post-default-content")).toBeVisible();
				await page.unroute("**" + indexPath, failIndex);
			}

			const input = search.getByRole("searchbox");
			await input.fill(query);
			await input.press("Enter");
			const results = page.locator("#blog-" + kind + "-search-results");
			await expect(results.getByRole("status")).toContainText(String(matches.length));
			await expect(results.locator("article h3 a")).toHaveCount(9);
			assert.deepEqual(await results.locator("article h3 a").evaluateAll(
				(links) => links.map((link) => link.getAttribute("href")),
			), matches.slice(0, 9).map((item) => item.href));
			await results.locator("nav button").filter({ hasText: /^2$/ }).click();
			await expect(results.locator("article h3 a").first()).toHaveAttribute("href", matches[9].href);
			await expect(results.getByRole("button", { name: clear })).toBeVisible();

			const requests = indexUrls.length;
			await input.fill("zzdreamy-only-no-results");
			await input.press("Enter");
			await expect(results.getByRole("status")).toContainText("0");
			assert.equal(indexUrls.length, requests);
			assert.deepEqual([...new Set(indexUrls)], [indexPath]);
			await results.getByRole("button", { name: clear }).click();
			await expect(results).toBeEmpty();
		}
		await context.close();
		console.log(lang + ": article, index, category, lazy request, results, retry and print passed");
	}
} finally {
	await browser?.close();
	server.closeAllConnections();
	await new Promise((done) => server.close(done));
}
