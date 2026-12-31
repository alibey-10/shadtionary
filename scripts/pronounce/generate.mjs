/*
 * Records how to say the name of every style: `public/say/styles/{slug}.mp3`.
 * The voice is Kokoro (Apache 2.0), which runs on this computer. Needs ffmpeg.
 *
 *   cd scripts/pronounce && bun install
 *   bun run generate              those that have no clip yet
 *   bun run generate ukiyo stijl  these again
 *   bun run generate --all        all of them again
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { KokoroTTS } from "kokoro-js";

const ROOT = new URL("../../", import.meta.url);
const OUT = new URL("public/say/styles/", ROOT);
const RATE = 24000;

/**
 * In IPA, the names that the model reads wrongly by itself. The stress mark
 * stands right before the vowel. Names from other languages are said the way
 * English speakers say them.
 */
const SAY = {
	ana: "ˈænəɡlˌɪf θɹˈiː dˈiː",
	aero: "fɹˈuːtɪɡɚ ˈɛɹoʊ",
	aurora: "əɹˈɔːɹə ɡɹˈeɪdiənt",
	bau: "bˈaʊhaʊs dʒˌiːoʊmˈɛtɹɪk",
	cel: "sˈɛl ʃˈeɪdɪd, ˈænɪmˌeɪ",
	collage: "kəlˈɑːʒ",
	coquette: "koʊkˈɛt",
	cottage: "kˈɑːɾɪdʒkˌɔːɹ",
	dither: "wˈʌn bˈɪt dˈɪðɚ",
	duo: "dˈuːoʊtˌoʊn",
	glass: "ɡlˌæsmˈɔːɹfɪzəm",
	hud: "tˈæktɪkəl hˈʌd",
	japandi: "dʒəpˈændi",
	kawaii: "kˌɑːwˈaɪiː",
	lino: "lˈaɪnoʊkˌʌt",
	mosaic: "moʊzˈeɪɪk",
	nb: "nˌiːoʊbɹˈuːɾəlˌɪzəm",
	neu: "nˌuːmˈɔːɹfɪzəm",
	nouveau: "ˈɑːɹt nˌuːvˈoʊ",
	riso: "ɹˈiːsoʊɡɹˌæf",
	skeuo: "skjˌuːəmˈɔːɹfɪzəm",
	steam: "stˈiːmpˌʌŋk",
	stijl: "də stˈaɪl",
	surreal: "səɹˈiːəlˌɪzəm",
	synth: "sˈɪnθwˌeɪv",
	ukiyo: "uːkˌiːjoʊˈeɪ",
	vapor: "vˈeɪpɚwˌeɪv",
	vhs: "vˌiːˌeɪtʃˈɛs, ˈænəlˌɔːɡ",
	wabi: "wˈɑːbi sˈɑːbi",
};

/** The letters the voice learned English with, which differ from plain IPA. */
const LETTERS = [
	["eɪ", "A"],
	["aɪ", "I"],
	["oʊ", "O"],
	["aʊ", "W"],
	["ɔɪ", "Y"],
	["dʒ", "ʤ"],
	["tʃ", "ʧ"],
	["ɜː", "ɜɹ"],
	["ɚ", "əɹ"],
	["əɹɹ", "əɹ"],
	["oːɹ", "ɔɹ"],
	["ɾ", "T"],
	["ɐ", "ə"],
	["ː", ""],
];

const { styles } = JSON.parse(
	readFileSync(new URL("src/contstants/styles.json", ROOT), "utf8"),
);
const asked = process.argv.slice(2);
const clip = (slug) => new URL(`${slug}.mp3`, OUT).pathname;
const unknown = [...asked.filter((a) => a !== "--all"), ...Object.keys(SAY)];
for (const slug of unknown)
	if (!styles.some((style) => style.slug === slug))
		throw new Error(`No style: ${slug}`);
const todo = styles.filter(({ slug }) =>
	asked.length
		? asked.includes("--all") || asked.includes(slug)
		: !existsSync(clip(slug)),
);

/** Cuts the silence at both ends and makes every clip equally loud. */
function tidy(samples) {
	const frame = RATE / 100;
	const levels = [];
	for (let at = 0; at + frame <= samples.length; at += frame) {
		let sum = 0;
		for (let i = at; i < at + frame; i++) sum += samples[i] ** 2;
		levels.push(Math.sqrt(sum / frame));
	}
	const floor = Math.max(...levels) * 0.01;
	const first = levels.findIndex((level) => level > floor);
	const last = levels.findLastIndex((level) => level > floor);
	// A little is left before the first sound and after the last.
	const cut = samples.slice(
		Math.max(0, first - 4) * frame,
		(last + 9) * frame,
	);
	const loud = levels.filter((level) => level > floor * 10);
	const rms = Math.sqrt(loud.reduce((sum, l) => sum + l * l, 0) / loud.length);
	const peak = cut.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
	const gain = Math.min(0.12 / rms, 0.89 / peak);
	const fade = RATE / 50;
	return cut.map(
		(s, i) => s * gain * Math.min(1, i / fade, (cut.length - 1 - i) / fade),
	);
}

function save(slug, samples) {
	const { status, stderr } = spawnSync(
		"ffmpeg",
		// biome-ignore format: one option per line says less
		["-y", "-v", "error", "-f", "f32le", "-ar", RATE, "-ac", "1", "-i", "-",
			"-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "64k", clip(slug)].map(String),
		{ input: Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength) },
	);
	if (status !== 0) throw new Error(`ffmpeg on ${slug}: ${stderr}`);
}

if (todo.length) {
	mkdirSync(OUT, { recursive: true });
	const voice = await KokoroTTS.from_pretrained(
		"onnx-community/Kokoro-82M-v1.0-ONNX",
		{ dtype: "fp32", device: "cpu" },
	);
	// `generate` turns text into IPA and gives that to the tokenizer. Here our own
	// IPA takes its place.
	const { tokenizer } = voice;
	let own;
	let said;
	voice.tokenizer = (ipa, options) => {
		// Without a full stop it swallows the last sound of a single word.
		said = `${LETTERS.reduce((s, [a, b]) => s.replaceAll(a, b), own ?? ipa)}.`;
		return tokenizer(said, options);
	};
	for (const { slug, name } of todo) {
		own = SAY[slug];
		const { audio } = await voice.generate(name.replace(" / ", ", "), {
			voice: "af_heart",
		});
		const samples = tidy(audio);
		save(slug, samples);
		const seconds = (samples.length / RATE).toFixed(2);
		console.log(`${slug}\t${name}\t${said}\t${seconds}s`);
	}
}
console.log(`${todo.length} recorded`);
