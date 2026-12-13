import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import type { APIRoute, GetStaticPaths } from 'astro';
import { credits, creditYear, typeOrder } from '../data/credits';
import { gear } from '../data/gear';
import { resumeSlug } from '../data/resume-file';

// One-page US Letter resume built at build time from the same data as the site (resume.json via
// credits.ts, and gear.ts), so it can't drift. Served at /<resumeSlug>.pdf and /resume.pdf
// (same bytes, see data/resume-file.ts).

const PAGE = { width: 612, height: 792 };
const MARGIN = 28;
const COLUMNS = 3;
const COLUMN_GAP = 16;
const COLUMN_WIDTH = (PAGE.width - 2 * MARGIN - (COLUMNS - 1) * COLUMN_GAP) / COLUMNS;

// Fonts are committed under src/assets/fonts (both SIL OFL, licenses alongside).
const fontDir = path.join(process.cwd(), 'src/assets/fonts');
const fonts = {
	heading: fs.readFileSync(path.join(fontDir, 'rubik-latin-600-normal.woff')),
	body: fs.readFileSync(path.join(fontDir, 'public-sans-latin-400-normal.woff')),
	bold: fs.readFileSync(path.join(fontDir, 'public-sans-latin-700-normal.woff')),
};

const color = { text: '#111111', muted: '#555555', rule: '#999999' };

// Credit title size to try, largest first. The meta (type and role) is half a point smaller but
// never below 7pt, the smallest text allowed.
const SIZES = [8, 7.75, 7.5, 7.25, 7];
const MIN_SIZE = 7;
const LINE_GAP = 1;

/** Shorter role names, PDF only: "1st Assistant Camera – B Cam" -> "1st AC (B)". */
const abbreviate = (role: string) =>
	role
		.replace('1st Assistant Camera', '1st AC')
		.replace('2nd Assistant Camera', '2nd AC')
		.replace('Director of Photography', 'DP')
		.replace('Camera Operator', 'Cam Op')
		.replace(/\s*[–-]\s*([AB]) Cam(era)?$/, ' ($1)')
		.replace(/\s*[–-]\s*(.+)$/, ' ($1)');

const newDoc = () => {
	const doc = new PDFDocument({
		size: [PAGE.width, PAGE.height],
		margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
		bufferPages: true,
		info: { Title: 'Nate Jones – 1st Assistant Camera Resume', Author: 'Nate Jones' },
	});
	doc.registerFont('heading', fonts.heading);
	doc.registerFont('body', fonts.body);
	doc.registerFont('bold', fonts.bold);
	return doc;
};

type Entry = { kind: 'heading'; label: string } | { kind: 'credit'; title: string; meta: string };

// Grouped by job type in the same order as the site's filter chips, newest first within each.
const entries: Entry[] = [];
for (const type of typeOrder) {
	const group = credits.filter((c) => c.type === type);
	if (group.length === 0) continue;
	entries.push({ kind: 'heading', label: type });
	for (const c of group) {
		entries.push({ kind: 'credit', title: c.title, meta: `${creditYear(c.date)} · ${abbreviate(c.role)}` });
	}
}

/** Draw one entry at (x, y) and return its height. */
const drawEntry = (doc: PDFKit.PDFDocument, entry: Entry, x: number, y: number, size: number) => {
	const metaSize = Math.max(MIN_SIZE, size - 0.5);
	if (entry.kind === 'heading') {
		doc.font('heading').fontSize(size + 2).fillColor(color.text).text(entry.label, x, y + 3, { width: COLUMN_WIDTH, lineGap: 0 });
		const bottom = doc.y + 1;
		doc.moveTo(x, bottom).lineTo(x + COLUMN_WIDTH, bottom).lineWidth(0.5).strokeColor(color.rule).stroke();
		return bottom + 2 - y;
	}
	doc
		.font('bold')
		.fontSize(size)
		.fillColor(color.text)
		.text(entry.title + ' ', x, y, { width: COLUMN_WIDTH, lineGap: LINE_GAP, continued: true })
		.font('body')
		.fontSize(metaSize)
		.fillColor(color.muted)
		.text(entry.meta, { lineGap: LINE_GAP });
	return doc.y - y + 1.5;
};

/** Height an entry takes, measured on a scratch document. */
const measure = (scratch: PDFKit.PDFDocument, entry: Entry, size: number) => {
	scratch.addPage();
	return drawEntry(scratch, entry, 0, 0, size);
};

const buildPdf = async () => {
	const doc = newDoc();
	const scratch = newDoc();
	const chunks: Buffer[] = [];
	doc.on('data', (c: Buffer) => chunks.push(c));
	const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

	const contentWidth = PAGE.width - 2 * MARGIN;
	const bottomLimit = PAGE.height - MARGIN;

	// Header.
	let y = MARGIN;
	doc.font('heading').fontSize(24).fillColor(color.text).text('Nate Jones', MARGIN, y, { width: contentWidth, lineGap: 0 });
	doc
		.font('bold')
		.fontSize(9.5)
		.text('ICG 600 1st Assistant Camera • Cinematographer • Colorist', MARGIN, doc.y + 1, { width: contentWidth });
	doc
		.font('body')
		.fontSize(8.5)
		.fillColor(color.muted)
		.text('Los Angeles  ·  nate@bynatejones.com  ·  bynatejones.com', MARGIN, doc.y + 2, { width: contentWidth });
	y = doc.y + 6;
	doc.moveTo(MARGIN, y).lineTo(PAGE.width - MARGIN, y).lineWidth(1).strokeColor(color.text).stroke();
	y += 6;

	// Gear block, drawn last at the bottom; measure it first to know where the credits must end.
	const gearText = gear.map(({ group, items }) => ({ group, text: items.join(', ') }));
	const gearSize = 7.5;
	const measureGear = (d: PDFKit.PDFDocument, at: number) => {
		d.font('heading').fontSize(9).fillColor(color.text).text('Gear', MARGIN, at, { width: contentWidth });
		for (const { group, text } of gearText) {
			d.font('bold').fontSize(gearSize).fillColor(color.text).text(`${group}: `, MARGIN, d.y + 1, { width: contentWidth, continued: true, lineGap: LINE_GAP });
			d.font('body').fillColor(color.muted).text(text, { lineGap: LINE_GAP });
		}
		return d.y;
	};
	scratch.addPage();
	const gearHeight = measureGear(scratch, 0) + 8;
	const gearTop = bottomLimit - gearHeight;
	const creditsBottom = gearTop - 4;

	// Credits: try the largest size at which everything flows through 3 columns.
	const place = (size: number) => {
		const placed: { entry: Entry; col: number; y: number }[] = [];
		let col = 0;
		let cy = y;
		for (let i = 0; i < entries.length; i++) {
			const entry = entries[i];
			let h = measure(scratch, entry, size);
			// A heading stays with the credit under it.
			const need = entry.kind === 'heading' ? h + measure(scratch, entries[i + 1], size) : h;
			if (cy + need > creditsBottom) {
				col++;
				cy = y;
				if (col >= COLUMNS) return null;
			}
			placed.push({ entry, col, y: cy });
			cy += h;
		}
		return placed;
	};

	let size = 0;
	let layout: ReturnType<typeof place> = null;
	for (const s of SIZES) {
		layout = place(s);
		if (layout) {
			size = s;
			break;
		}
	}
	if (!layout) throw new Error(`Resume PDF: credits do not fit on one page even at ${MIN_SIZE}pt`);

	for (const { entry, col, y: ey } of layout) {
		drawEntry(doc, entry, MARGIN + col * (COLUMN_WIDTH + COLUMN_GAP), ey, size);
	}

	doc.moveTo(MARGIN, gearTop).lineTo(PAGE.width - MARGIN, gearTop).lineWidth(0.5).strokeColor(color.rule).stroke();
	const gearBottom = measureGear(doc, gearTop + 4);
	if (gearBottom > bottomLimit) throw new Error('Resume PDF: gear block overflows the page');

	const pages = doc.bufferedPageRange().count;
	if (pages !== 1) throw new Error(`Resume PDF must be one page, got ${pages}`);
	console.log(`[resume.pdf] 1 page, credits at ${size}pt`);

	doc.end();
	return done;
};

export const getStaticPaths: GetStaticPaths = () => [{ params: { file: resumeSlug } }];

export const GET: APIRoute = async () => {
	const pdf = await buildPdf();
	return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf' } });
};
