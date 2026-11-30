import type { APIRoute, GetStaticPaths } from "astro";
import { fetchBlogs } from "@/lib/blogRoutes";
import { buildBlogSearchItems } from "@/lib/blogSearch";
import { isValidLang, LANGS } from "@/lib/i18n";

export const prerender = true;

export const getStaticPaths = (() =>
	LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
	const { lang } = params;
	if (!isValidLang(lang)) return new Response(null, { status: 404 });

	return Response.json(buildBlogSearchItems(await fetchBlogs(lang), lang));
};
