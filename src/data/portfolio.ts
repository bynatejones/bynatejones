import type { ImageMetadata } from 'astro';

// Portfolio stills, in display order. To add one: drop the file in src/assets/portfolio/
// and add a line here.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/portfolio/*.{jpg,jpeg,png}', {
	eager: true,
});

const stills: { file: string; alt: string }[] = [
	{ file: 'faerie01.jpg', alt: 'Close-up of a creature in a moss-covered antler-like skull mask, from the short film Faerie' },
	{ file: 'faerie009.jpg', alt: 'Dimly lit profile of a bearded man looking down, from Faerie' },
	{ file: 'imwaiting01.jpg', alt: "Low-angle shot of a silver-slippered pair of feet beside a boxer in a dark warehouse, from I'm Waiting" },
	{ file: 'imwaiting04.jpg', alt: "Two shirtless boxers sparring in front of a bright backlight, from I'm Waiting" },
	{ file: 'imwaiting05.jpg', alt: "Bearded, tattooed boxer glaring at the camera in a hazy warehouse ring, from I'm Waiting" },
	{ file: 'faerie034.jpg', alt: 'Two silhouetted figures sitting in a cave mouth with a basket, looking out at a forest, from Faerie' },
	{ file: 'faerie036.jpg', alt: 'Shadowy creature in a dark cave with a faint rim of light, from Faerie' },
	{ file: 'faerie048.jpg', alt: 'Young girl with long hair looking off-camera in a dark room, from Faerie' },
	{ file: 'imwaiting06.jpg', alt: "Silhouette of a boxer mid-swing against a bright light and a corrugated metal ceiling, from I'm Waiting" },
	{ file: 'imwaiting07.jpg', alt: "Boxer in white trunks lying bloodied on the floor in a spotlight as a woman in silver shoes stands over him, from I'm Waiting" },
	{ file: 'grand-falls-2.jpg', alt: 'Starry night sky over Grand Falls waterfalls in the Arizona desert' },
	{ file: 'grand-falls-4.jpg', alt: 'SUV parked on a desert road beneath a dense field of stars' },
	{ file: 'sky-4-scaled.jpg', alt: 'Night sky with a faint meteor trail above an orange-lit horizon' },
	{ file: 'still001.jpg', alt: 'Young man in a plaid shirt and red tee standing at the top of an outdoor metal staircase' },
	{ file: 'still003-1-scaled.jpg', alt: 'Man smoking a cigarette at a typewriter in a sunlit room' },
	{ file: 'still004.jpg', alt: 'Sepia-toned period shot of a woman and a boy looking out a window' },
	{ file: 'still006.jpg', alt: 'Silhouetted man in a hat standing beside a wooden cross at dusk in the desert' },
	{ file: 'still014.jpg', alt: 'Man in a wide-brimmed hat standing in a desert landscape with mountains behind' },
	{ file: 'imwaiting02.jpg', alt: "Boxer in black gloves seen from below, shot through haze toward a warm light, from I'm Waiting" },
	{ file: 'imwaiting03.jpg', alt: "Two boxers in a ring lit by warm practical lights, one bloodied, seen from a low angle, from I'm Waiting" },
	{ file: 'still015.jpg', alt: 'Curly-haired man in dirty period clothes sitting on a cabin floor' },
	{ file: 'still020.jpg', alt: 'Woman in a nightgown holding an oil lantern, startled, in a dim bedroom' },
	{ file: 'still028.jpg', alt: 'Period family dinner scene: a woman, a man and a boy seated at a wooden table by a window' },
	{ file: 'yosemite.jpg', alt: 'Moonlit Yosemite cliffs and pine trees under a starry night sky' },
];

export const portfolio = stills.map(({ file, alt }) => {
	const image = files[`../assets/portfolio/${file}`]?.default;
	if (!image) throw new Error(`Portfolio image not found: src/assets/portfolio/${file}`);
	return { image, alt };
});
