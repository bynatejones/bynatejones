import { credits } from './credits';

/**
 * How a logo is recoloured so every logo reads as white/light on the dark card (classes in
 * FeaturedCredits.astro):
 *  - plain: already white, shown as is
 *  - silhouette: flat one-colour mark, turned solid white
 *  - greyscale: has interior detail, so it is greyed and brightened instead of flattened
 */
type Treatment = 'plain' | 'silhouette' | 'greyscale';

type LogoSpec = { name: string; treatment: Treatment };

const logo = (name: string, treatment: Treatment): LogoSpec => ({ name, treatment });

// One card per credit, looked up by exact title in resume.json. Logos are in public/assets/brands/.
const cards: { title: string; logos: LogoSpec[] }[] = [
	{ title: "Netflix - 'Woman of the Hour' EPK", logos: [logo('netflix', 'silhouette')] },
	{ title: "Amazon Studios - 'Rings of Power' Press Event", logos: [logo('amazon-studios', 'plain')] },
	{ title: 'Joker: Folie a Deux EPK', logos: [logo('warner-bros', 'greyscale')] },
	{ title: 'Sam Smith - Apple Music Live', logos: [logo('apple', 'plain')] },
	{ title: "Nike SB - '20 Years'", logos: [logo('nike', 'plain')] },
	{ title: 'Adidas', logos: [logo('adidas', 'plain')] },
	{ title: 'Marvel x Adidas x Lexus', logos: [logo('adidas', 'plain'), logo('lexus', 'plain')] },
	{ title: 'Nissan', logos: [logo('nissan', 'plain')] },
	{ title: "ESPN 30 for 30 - 'FaZe Clan'", logos: [logo('espn', 'silhouette')] },
	{ title: 'Supergirl x Waymo', logos: [logo('warner-bros', 'greyscale'), logo('waymo', 'greyscale')] },
	{ title: 'Polymarket', logos: [logo('polymarket', 'plain')] },
	{ title: 'Kaiser Permanente', logos: [logo('kaiser-permanente', 'plain')] },
];

export const featured = cards.map(({ title, logos }) => {
	const credit = credits.find((c) => c.title === title);
	if (!credit) throw new Error(`Featured credit not found in resume.json: ${title}`);
	return {
		title,
		type: credit.type,
		role: credit.role,
		logos: logos.map(({ name, treatment }) => ({ src: `/assets/brands/${name}.png`, treatment })),
	};
});
