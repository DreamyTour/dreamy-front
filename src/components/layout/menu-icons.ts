import {
	Backpack,
	Bike,
	Binoculars,
	BookOpen,
	Building2,
	Bus,
	Compass,
	CreditCard,
	createLucideIcon,
	Droplets,
	FileCheck2,
	Flag,
	Footprints,
	HeartHandshake,
	Hotel,
	Landmark,
	LandPlot,
	Leaf,
	LockKeyhole,
	type LucideIcon,
	Luggage,
	Map as MapIcon,
	MapPin,
	MapPinned,
	Milestone,
	Mountain,
	MountainSnow,
	Navigation,
	Phone,
	Plane,
	Route,
	Sailboat,
	ShieldCheck,
	Ship,
	Signpost,
	Sun,
	Sunrise,
	Telescope,
	Tent,
	Ticket,
	TrainFront,
	Trees,
	Users,
	Waves,
	Waypoints,
	Wine,
} from "lucide-react";
import type { Link } from "@/types/global";

const Volcano = createLucideIcon("Volcano", [
	[
		"path",
		{
			d: "M2 21 9 8h6l7 13H2ZM9 8l3 4 3-4M10 4l-1-2m5 2 1-2M12 6V2",
			key: "volcano",
		},
	],
]);
const MachuPicchu = createLucideIcon("MachuPicchu", [
	[
		"path",
		{
			d: "m2 14 5-8 3 4 4-8 5 12M2 21h20M4 18h16M6 15h12M9 15v-4h5v4m-3 0v-2",
			key: "citadel",
		},
	],
]);

function normalize(text: string): string {
	return text
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[-_/]+/g, " ")
		.replace(/\s+/g, " ");
}

// Nearby stops share a region: Cusco + Machu Picchu is an archaeological visit,
// while Lima + Cusco + Puno is a multi-destination circuit.
const destinationRegions = [
	/\blima\b/,
	/\bcusco\b|\bcuzco\b|machu picchu|valle sagrado|sacred valley/,
	/arequipa|arquipa|colca/,
	/\bpuno\b|titicaca/,
	/\bica\b|huacachina|nazca|paracas/,
	/iquitos|maldonado|amazon|tambopata|\bmanu\b|selva|rainforest/,
	/bolivia|uyuni|la paz|tunupa|tarija/,
	/atacama|tatio|\bchile\b/,
];

const informationRules: [RegExp, LucideIcon][] = [
	[/payment|\bpago\b|pagamento/, CreditCard],
	[/esnna|\besna\b/, ShieldCheck],
	[/privacy|privacidad|privacidade|\bdata\b|\bdatos\b|\bdados\b/, LockKeyhole],
	[/terms|terminos|termos|condicion|condico/, FileCheck2],
	[/polic|politic/, BookOpen],
	[/client/, HeartHandshake],
	[/contact|contato|planea tu viaje|plan your trip|planeje sua viagem/, Phone],
	[/about|nosotros|sobre/, Users],
];

const tourRules: [RegExp, LucideIcon][] = [
	[/inca jungle|bicicl|\bbik(?:e|ing)\b|ciclismo/, Bike],
	[/salkantay/, MountainSnow],
	[/ausangate/, MountainSnow],
	[/lares|huchuy|inca trail|camino inca|caminho inca|trilha inca/, Footprints],
	[/choquequirao/, MachuPicchu],
	[/humantay/, Waves],
	[/astronom|astronomy|stargazing|stars|estrellas|estrelas/, Telescope],
	[/geyser|geiser|tatio/, Droplets],
	[/wine|vino|vinho|tarija/, Wine],
	[/tunupa|volcan|vulcao/, Volcano],
	[/lagoon|laguna|laguan|lagoa/, Waves],
	[/rainbow|colores|colorida|\bcores\b|arco\s?iris/, Mountain],
	[/moon|luna|\blua\b|piedras rojas|pedras vermelhas/, Mountain],
	[
		/iquitos|maldonado|amazon|tambopata|\bmanu\b|selva|rainforest|jungle/,
		Trees,
	],
	[/uyuni|salar|salt flat/, LandPlot],
	[/nazca/, Plane],
	[/paracas|ballestas|titicaca|\bpuno\b/, Sailboat],
	[/arequipa|arquipa|colca/, Volcano],
	[/\bica\b|huacachina|atacama|desert/, Sun],
	[/machu picchu|pisac|ollantaytambo|sacsayhuaman/, MachuPicchu],
	[/cusco|cuzco|city tour/, Landmark],
	[/\blima\b/, Building2],
	[/trek|hiking|caminata|trilha|caminhada/, Footprints],
];

function getMenuIcon(link: Link): LucideIcon {
	// URLs supply destination names omitted from short or translated labels.
	let pathname = "";
	try {
		pathname = decodeURIComponent(
			new URL(link.url, "https://dreamy.tours/").pathname,
		);
	} catch {
		// A malformed URL must not break the rest of the navigation.
	}
	const label = normalize(link.label);
	const text = `${label} ${normalize(pathname)}`;
	const information = informationRules.find(([pattern]) => pattern.test(text));
	if (information) return information[1];

	// A desert-focused title keeps its theme even if a translated slug lists
	// another stop that is not present in the other language versions.
	if (/desiert|desert/.test(label) && !/uyuni|salar|salt flat/.test(label))
		return Sun;

	const regionCount = destinationRegions.filter((pattern) =>
		pattern.test(text),
	).length;
	const countryCircuit =
		/^(?:(?:exploring|explorando|tours?|pacotes?|paquetes?|packages?)\s+)*(?:peru|bolivia)\s+\d/.test(
			label,
		);
	if (regionCount > 1 || countryCircuit) return Route;

	return tourRules.find(([pattern]) => pattern.test(text))?.[1] ?? Route;
}

// Every alternative stays within the same activity or travel theme.
const circuitIcons: LucideIcon[] = [
	Route,
	MapIcon,
	MapPinned,
	Waypoints,
	Compass,
	Signpost,
	Milestone,
	MapPin,
	Navigation,
	Luggage,
	Backpack,
	Bus,
	TrainFront,
	Ticket,
	Hotel,
	Flag,
];
const hikingIcons: LucideIcon[] = [
	Footprints,
	MountainSnow,
	Mountain,
	Backpack,
	Tent,
	Compass,
	Flag,
	Binoculars,
	Route,
	MapIcon,
	Signpost,
];
const themeAlternatives = new Map<LucideIcon, LucideIcon[]>([
	[Route, circuitIcons],
	[Footprints, hikingIcons],
	[MountainSnow, hikingIcons],
	[Mountain, [Mountain, MountainSnow, LandPlot, Sun, Binoculars, Footprints]],
	[MachuPicchu, [MachuPicchu, Landmark, MapPinned, Footprints, Binoculars]],
	[Landmark, [Landmark, MachuPicchu, Building2, MapPinned]],
	[Building2, [Building2, Landmark, MapPinned, MapIcon]],
	[Waves, [Waves, Droplets, Sailboat, Ship, LandPlot, Binoculars]],
	[Sailboat, [Sailboat, Ship, Waves, Binoculars]],
	[Trees, [Trees, Leaf, Binoculars, Footprints, Backpack]],
	[Volcano, [Volcano, MountainSnow, Mountain, LandPlot, Binoculars]],
	[Sun, [Sun, Sunrise, LandPlot, Mountain, Binoculars]],
	[LandPlot, [LandPlot, Sun, Mountain, MapPinned]],
	[Droplets, [Droplets, Waves, LandPlot]],
	[Telescope, [Telescope, Binoculars]],
	[Wine, [Wine, Leaf]],
	[Bike, [Bike, Backpack, Mountain, Footprints]],
	[Plane, [Plane, MapIcon, Binoculars]],
	[LockKeyhole, [LockKeyhole, ShieldCheck, FileCheck2]],
	[FileCheck2, [FileCheck2, BookOpen, ShieldCheck]],
]);

function variationScore(value: string): number {
	let hash = 2166136261;
	for (const char of value)
		hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
	return hash >>> 0;
}

export function getMenuIcons(links: Link[]): LucideIcon[] {
	const used = new Set<LucideIcon>();
	return links.map((link, index) => {
		const primary = getMenuIcon(link);
		// Seed by theme and position, so translated menus and SSR/client renders
		// share a varied arrangement without changing on every page load.
		const seed = `${primary.displayName}:${index}`;
		const alternatives = [
			...(themeAlternatives.get(primary) ?? [primary]),
		].sort(
			(a, b) =>
				variationScore(`${seed}:${a.displayName}`) -
				variationScore(`${seed}:${b.displayName}`),
		);
		const icon =
			[primary, ...alternatives, ...circuitIcons].find(
				(candidate) => !used.has(candidate),
			) ?? primary;
		used.add(icon);
		return icon;
	});
}
