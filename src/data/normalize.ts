/** Lowercase, no accents, straight quotes and hyphens: what search compares ("Folie à Deux" -> "folie a deux"). */
export const normalize = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/\u2013/g, '-')
		.toLowerCase();
