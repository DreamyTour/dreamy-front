import type { Imagen, SEO } from "./common";

// Tipo para bloques de Strapi v5
export interface StrapiBlock {
	type: string;
	version?: number;
	children?: StrapiBlockChild[];
	[key: string]: unknown;
}

export interface StrapiBlockChild {
	type: string;
	text?: string;
	bold?: boolean;
	italic?: boolean;
	underline?: boolean;
	strikethrough?: boolean;
	code?: string;
	url?: string;
	children?: StrapiBlockChild[];
}

export interface Badge {
	titulo: string;
	content: string;
	icono: Imagen;
}

export interface Timeline {
	day: string;
	titulo: string;
	itemsDay: StrapiBlock[];
}
export interface Acordeon {
	titulo: string;
	contenido: StrapiBlock[];
}

export interface Overview {
	titulo: string;
	timeline: Timeline[];
}
export interface Itinerary {
	titulo: string;
	acordeon: Acordeon[];
}
export interface Included {
	titulo: string;
	contenido: StrapiBlock[];
}
export interface Information {
	titulo: string;
	acordeon: Acordeon[];
}
export interface Price {
	titulo: string;
	contenido: StrapiBlock[]; // blocks ( Strapi v5)
}

export interface MapStop {
	id: number;
	order: number;
	title: string;
	imagen?: Imagen | null;
	description: string;
	duration?: string;
	routeText?: string;
	/** Transport from the previous stop to this destination. */
	transportMode?: "walking" | "bus" | "train" | "flight" | "boat" | null;
	routePlan?: unknown;
	/** Optional reviewed GeoJSON LineString or array of [longitude, latitude]. */
	routeGeometry?: unknown;
	latitude: number;
	longitude: number;
}

export interface Maps {
	id: number;
	imagenRecorrido?: Imagen | null;
	mapstops: MapStop[];
}

export interface Tab {
	overview: Overview;
	itinerary: Itinerary;
	included: Included;
	information: Information;
	price: Price;
	maps?: Maps | null;
}

export interface Category {
	id: number;
	nombre: string;
	slug: string;
}

export interface Tour {
	id: number;
	documentId: string;
	titulo: string;
	content: StrapiBlock[];
	whyChooseTour?: string | null;
	slug: string;
	cardBadge?: "promocion" | "best_seller" | "nuevo" | null;
	orden?: number | null;
	priceTour?: number;
	imagenDestacada: Imagen | Imagen[];
	badge: Badge[];
	tab: Tab;
	categories: Category[];
	seo?: SEO;
}
