import { expect, test } from "bun:test";
import {
	Bike,
	Footprints,
	MountainSnow,
	Route,
	Sun,
	Telescope,
	Trees,
	Waves,
} from "lucide-react";
import type { Link } from "@/types/global";
import { getMenuIcons } from "./menu-icons";

function link(label: string, url = "#"): Link {
	return { id: 1, label, url, isButton: false, isExternal: false };
}

test("similar routes get distinct themed icons with a stable arrangement", () => {
	const salkantay = link("Salkantay Trek a Machu Picchu 4 días");
	const longer = link("Salkantay Trek a Machu Picchu 5 días");
	const lares = link("Lares Trek a Machu Picchu 4 días");
	const icons = getMenuIcons([salkantay, longer, lares]);
	expect(icons[0]).toBe(MountainSnow);
	expect(new Set(icons).size).toBe(3);
	expect(getMenuIcons([salkantay, longer, lares])).toEqual(icons);
});

test("archaeological treks keep an Andean citadel instead of a brick wall", () => {
	const icons = getMenuIcons([
		link("Choquequirao Trek 4 días"),
		link("Choquequirao Trek a Machu Picchu 6 días"),
	]);
	expect(icons[0]).not.toBe(icons[1]);
	expect(icons[0].displayName).toBe("MachuPicchu");
});

test("activities take precedence over the shared Machu Picchu destination", () => {
	expect(
		getMenuIcons([
			link("Inca Jungle a Machu Picchu 4 días"),
			link("Machu Picchu y Laguna Humantay 6 días"),
			link("Lares Trek y Camino Inca Corto 4 días"),
		]),
	).toEqual([Bike, Waves, Footprints]);
});

test("multi-destination circuits get distinct travel icons without globes", () => {
	const circuits = [
		"Arequipa y Puno 5 días",
		"Lima, Cusco y Puno 10 días",
		"Lima, Ica, Nazca, Cusco y Puno 12 días",
		"Perú y Bolivia 12 días",
	];
	const icons = getMenuIcons(circuits.map((label) => link(label)));
	expect(icons[0]).toBe(Route);
	expect(new Set(icons).size).toBe(circuits.length);
	expect(
		icons.some((icon) =>
			/Globe|Sparkles|BrickWall/.test(icon.displayName ?? ""),
		),
	).toBe(false);
});

test("Spanish, English and Portuguese select the same tour themes", () => {
	for (const [labels, icon] of [
		[
			[
				"Camino Inca Corto 2 días",
				"Short Inca Trail 2 days",
				"Trilha Inca Curto 2 días",
			],
			Footprints,
		],
		[["Tours en Iquitos", "Tours in Iquitos", "Passeios em Iquitos"], Trees],
		[
			[
				"Tour Astronómico Atacama",
				"Astronomy Tour Atacama",
				"Passeio Astronômico Atacama",
			],
			Telescope,
		],
		[["Laguna de Colores", "Colors Lagoon", "Lagoas Coloridas"], Waves],
	] as const) {
		for (const label of labels)
			expect(getMenuIcons([link(label)])[0]).toBe(icon);
	}
});

test("destination slugs clarify abbreviated labels without using query parameters", () => {
	const icon = getMenuIcons([
		link("Cusco 7 días", "/es/cusco-machu-picchu-7-dias/?campaign=jungle"),
	])[0];
	expect(icon.displayName).toBe("MachuPicchu");
});

test("desert titles stay consistent across slugs with different stop names", () => {
	for (const destination of [
		link(
			"Desierto de San Pedro de Atacama 7 días",
			"san-pedro-atacama-uyuni-7-dias",
		),
		link(
			"San Pedro de Atacama Desert 7 days",
			"san-pedro-atacama-uyuni-7-days",
		),
		link("Deserto de San Pedro de Atacama 7 dias", "san-pedro-atacama-7-dias"),
	])
		expect(getMenuIcons([destination])[0]).toBe(Sun);
});

test("unrecognized or malformed links receive distinct travel fallbacks", () => {
	const links = [
		link("New experience", "/%E0%A4%A"),
		link("Another experience"),
		link("New experience"),
	];
	const icons = getMenuIcons(links);
	expect(icons[0]).toBe(Route);
	expect(new Set(icons).size).toBe(links.length);
	expect(getMenuIcons(links)).toEqual(icons);
});

test("a dense package menu has fifteen distinct icons", () => {
	const links = Array.from({ length: 15 }, (_, index) =>
		link(`Lima, Cusco y Puno ${index + 1} días`),
	);
	const icons = getMenuIcons(links);
	expect(new Set(icons).size).toBe(15);
	expect(getMenuIcons(links)).toEqual(icons);
});
