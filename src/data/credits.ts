import resume from './resume.json';

export type Credit = (typeof resume)[number];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Newest first. Dates are stored as "YYMM". */
export const credits: Credit[] = [...resume].sort((a, b) => parseInt(b.date) - parseInt(a.date));

/** "2609" -> "Sep 2026" */
export const formatDate = (date: string) => `${months[parseInt(date.slice(2)) - 1]} 20${date.slice(0, 2)}`;

/** "2609" -> "2026" */
export const creditYear = (date: string) => `20${date.slice(0, 2)}`;

/** Display order of credit types (filter chips and anywhere else the order matters). */
export const typeOrder = ['Feature Film', 'Episodic', 'Commercial', 'Music Video', 'Documentary', 'Live Event', 'EPK', 'Short Film'];

/** Credit types in typeOrder with how many credits each has. Throws on a type missing from typeOrder. */
export const typeCounts: [string, number][] = (() => {
	const counts = new Map<string, number>();
	for (const { type } of credits) {
		if (!typeOrder.includes(type)) throw new Error(`Credit type not in typeOrder: ${type}`);
		counts.set(type, (counts.get(type) ?? 0) + 1);
	}
	return typeOrder.filter((t) => counts.has(t)).map((t) => [t, counts.get(t)!]);
})();
