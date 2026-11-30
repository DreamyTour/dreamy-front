import { CircleAlert, CircleArrowUp } from "lucide-react";
import * as React from "react";
import StrapiRichTextInline from "@/components/content/StrapiRichTextInline";
import StrapiRichTextTable from "@/components/content/StrapiRichTextTable";
import { normalizeLists } from "@/lib/strapiBlocks";
import type { StrapiBlock, StrapiBlockChild } from "@/types/tours";

type Variant = "included" | "price" | "overview";

const tabHeadingClass =
	"mb-2 mt-4 text-xl font-medium leading-tight tracking-tight text-foreground md:font-extrabold";
const tabSubheadingClass =
	"mb-2 mt-3 text-lg font-bold leading-snug text-gray-800";

interface Props {
	content?: StrapiBlock[];
	variant?: Variant;
}

function renderTextNodes(children: StrapiBlockChild[]) {
	return <StrapiRichTextInline nodes={children} />;
}

function getIncludedListStyle(
	normalizedContent: StrapiBlock[],
	blockIndex: number,
) {
	let headingIndex = 0;

	for (let index = blockIndex - 1; index >= 0; index--) {
		if (normalizedContent[index].type !== "heading") continue;

		const level = (normalizedContent[index] as { level?: number }).level;
		if (level === 2 || level === 3) {
			headingIndex = normalizedContent.slice(0, index).filter((block) => {
				const headingLevel = (block as { level?: number }).level;
				return (
					block.type === "heading" && (headingLevel === 2 || headingLevel === 3)
				);
			}).length;
		}
		break;
	}

	const styles = [
		{ icon: "\u2713", color: "text-green-600" },
		{ icon: "\u00d7", color: "text-secondary" },
		{ icon: "!", color: "text-yellow-600" },
	];

	return styles[headingIndex % styles.length];
}

function normalizeText(value: string) {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase();
}

function getBlockText(children: StrapiBlockChild[] = []): string {
	return children
		.map((child) => `${child.text || ""}${getBlockText(child.children || [])}`)
		.join(" ");
}

function isGeneralConditionsSection(
	content: StrapiBlock[],
	blockIndex: number,
) {
	for (let index = blockIndex - 1; index >= 0; index--) {
		const block = content[index];
		if (block.type !== "heading") continue;

		const heading = normalizeText(getBlockText(block.children || []));
		return /condiciones generales|general conditions|condicoes gerais/.test(
			heading,
		);
	}
	return false;
}

function isWhatToBringSection(content: StrapiBlock[], blockIndex: number) {
	for (let index = blockIndex - 1; index >= 0; index--) {
		const block = content[index];
		if (block.type !== "heading") continue;

		const heading = normalizeText(getBlockText(block.children || []))
			.replace(/[¿?!.:]/g, "")
			.trim();
		return /^(que (?:(?:necesito|debo) )?llevar|what (?:to bring|(?:should|do) i (?:need to )?bring)|o que (?:(?:devo|preciso) )?levar)$/.test(
			heading,
		);
	}
	return false;
}

function renderList(
	block: StrapiBlock,
	normalizedContent: StrapiBlock[],
	blockIndex: number,
	variant: Variant,
) {
	const format = (block as { format?: string }).format;
	const blockKey = JSON.stringify(block);
	const ListTag = format === "ordered" ? "ol" : "ul";
	const isOrdered = format === "ordered";
	const isOverview = variant === "overview";
	const includedStyle =
		variant === "included"
			? getIncludedListStyle(normalizedContent, blockIndex)
			: null;
	const isConditionsList =
		variant === "included" &&
		isGeneralConditionsSection(normalizedContent, blockIndex);
	const isWhatToBringList =
		variant === "included" &&
		isWhatToBringSection(normalizedContent, blockIndex);
	const icon = variant === "included" ? includedStyle?.icon : "\u2022";
	const iconClass =
		variant === "included"
			? `${includedStyle?.color} text-xl`
			: "text-green-600 text-2xl";

	return (
		<ListTag
			key={blockKey}
			className={`${isOrdered ? "list-decimal" : "list-none"} my-3 ml-0 space-y-2 ${isOverview ? "" : "p-3"}`}
		>
			{(block.children || []).map((listItem: StrapiBlockChild) => {
				return (
					<li key={JSON.stringify(listItem)} className="flex items-start gap-2">
						{!isOrdered &&
							(isConditionsList || isWhatToBringList ? (
								<span
									className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
									aria-hidden="true"
								>
									{isWhatToBringList ? (
										<CircleArrowUp size={14} strokeWidth={2} />
									) : (
										<CircleAlert size={14} strokeWidth={2} />
									)}
								</span>
							) : (
								<span className={`${iconClass} font-bold`}>{icon}</span>
							))}
						<span
							className={`text-base ${isOverview ? "mt-1 text-gray-600" : "text-gray-700"}`}
						>
							{renderTextNodes(listItem.children || [])}
						</span>
					</li>
				);
			})}
		</ListTag>
	);
}

export default function TourRichTextBlocks({
	content,
	variant = "price",
}: Props) {
	const normalizedContent = React.useMemo(
		() => (Array.isArray(content) ? normalizeLists(content) : []),
		[content],
	);

	if (normalizedContent.length === 0) return null;

	return (
		<div className="space-y-4">
			{normalizedContent.map((block, blockIndex) => {
				const blockKey = JSON.stringify(block);

				if (block.type === "heading") {
					const level = (block as { level?: number }).level;
					const HeadingTag = level && level >= 4 ? "h4" : "h3";

					return (
						<HeadingTag
							key={blockKey}
							className={
								level && level >= 4 ? tabSubheadingClass : tabHeadingClass
							}
						>
							{renderTextNodes(block.children || [])}
						</HeadingTag>
					);
				}

				if (block.type === "list") {
					return renderList(block, normalizedContent, blockIndex, variant);
				}

				if (block.type === "table")
					return <StrapiRichTextTable key={blockKey} block={block} />;
				if (block.type === "paragraph") {
					return (
						<p
							key={blockKey}
							className="mb-2 text-base leading-relaxed text-gray-600"
						>
							{renderTextNodes(block.children || [])}
						</p>
					);
				}

				if (block.type === "quote") {
					return (
						<blockquote
							key={blockKey}
							className="my-2 border-l-4 border-primary pl-4 text-base italic text-gray-600"
						>
							{renderTextNodes(block.children || [])}
						</blockquote>
					);
				}

				return null;
			})}
		</div>
	);
}
