import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F, FPS} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Bed8} from '../../v8/sound8';
import {Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Icon, Mesh, MGrade, Sfx, Stamp, useLay} from '../Mozon';
import {Flag, FlagK} from '../langues/Flags';
import {M} from '../themeMozon';

/**
 * Al Mozon × Mikaels · « 2 profs d'allemand » : Zied (0 → 20,5 s) puis Ghada (6,7 → 20,1 s et 36,3 s → fin).
 * La voix ne coupe jamais (piste unique voix_profs.wav, 3 morceaux coupés dans les silences, volume égalisé).
 * Plans du centre de 1 à 3 s : soit écran partagé (prof en haut, centre en bas), soit plein écran (carte flottante),
 * V2 : écran partagé uniquement (centre en haut, prof en bas), plus de plan de porte à 20 s ; dans l'ordre de l'arrivée : rue → façade → portail qui s'ouvre → on entre → la villa.
 * Skill remotion-motion-graphics : ressorts, entrées décalées, sorties plus rapides, étalonnage + grain + vignette.
 */

const s = (sec: number) => Math.round(sec * FPS);

// ------------------------------------------------ montage (secondes sur la piste voix)
const Z_END = 18.72; // V6 : Zied finit sa phrase (coupé dans le silence avant « كانك تخدم ولا تقرا »)
const G_SRC = 6.72; // Ghada parle d'un seul bloc : source 6,72 → 44,42 (de son nom jusqu'à « 99 008 008 »)
const G_OFF = Z_END - G_SRC; // temps vidéo = temps source Ghada + G_OFF
const VOICE_END = 44.42 + G_OFF;
const CTA = 3.4;
export const PROFS_V11_DUR = s(VOICE_END + CTA);

type Clip = {at: number; src: string; trim: number; pos?: string; zoom?: number; label?: string; latin?: boolean};
type Win = {a: number; b: number; clips: Clip[]; profZoom?: number};
/** V2 : plus de plein écran. Chaque plan du centre = écran partagé, le centre EN HAUT, le prof reste visible EN BAS. */
/** V7 : uniquement les séquences choisies par le client, dans son ordre : rue → plaque → portail → élèves → classe. */
const WIN: Win[] = [
	// Zied « … ici, chez Al Mozon » : la rue devant le centre, puis la plaque
	{a: 8.45, b: 13.0, clips: [
		{at: 8.45, src: 'rue2', trim: 2.95, pos: '0% 50%', zoom: 1.04, label: 'رادس'}, // V8 : fin du plan seulement, la façade Al Mozon (pas l'épicerie)
		{at: 10.05, src: 'plaque', trim: 0.2, pos: '50% 45%', zoom: 1.08, label: 'Al Mozon Academy', latin: true},
	]},
	// le portail s'ouvre (fin de Zied), puis les élèves dans le jardin (début de Ghada : cache le bandeau « Examinatrice ECL w ÖSD »)
	{a: 15.75, b: 22.9, profZoom: 1.38, clips: [
		{at: 15.75, src: 'entree', trim: 9.6, label: 'أهلا بيك'},
		{at: 19.0, src: 'eleves', trim: 0, pos: '50% 55%'},
	]},
	// Ghada « je travaille comme prof chez Al Mozon » : le prof en classe (cache aussi les logos ösd/ECL incrustés)
	{a: 26.6, b: 29.65, profZoom: 1.38, clips: [{at: 26.6, src: 'classe', trim: 0, pos: '50% 45%', zoom: 1.06}]},
];

const IN = 8;
const OUT = 6;
const easeO = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeI = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** 0 → 1 → 0 autour d'une fenêtre [a, b] (images) : entrée en IN images, sortie plus rapide en OUT. */
const env = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.min(easeO((f - a) / IN), 1 - easeI((f - (b - OUT)) / OUT)));
const splitAt = (f: number) => Math.max(0, ...WIN.map((w) => env(f, s(w.a), s(w.b))));
/** Zoom du prof dans la moitié basse (centré sur le visage) quand la fenêtre le demande. */
const profZoomAt = (f: number) => 1 + Math.max(0, ...WIN.map((w) => (w.profZoom ? (w.profZoom - 1) * env(f, s(w.a), s(w.b)) : 0)));

// ------------------------------------------------ les profs (image seule, la voix est à part)
const Prof: React.FC = () => {
	const f = useCurrentFrame();
	const {H, vertical} = useLay();
	const sp = splitAt(f);
	const boxH = H - sp * (H / 2);
	const y0 = vertical ? 50 : 61;
	const zied = f < s(Z_END);
	const pos = `50% ${y0 - sp * (vertical ? (zied ? 44 : 5) : zied ? 53 : 18)}%`;
	const push = (1.02 + (f % 300) * 0.00012) * profZoomAt(f);
	const vid = (src: string, from: number, dur: number, srcStart: number) => (
		<Sequence from={from} durationInFrames={dur}>
			<OffthreadVideo src={staticFile(`mozon/profs/${src}.mp4`)} muted trimBefore={s(srcStart)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${push})`, transformOrigin: '50% 35%'}} />
		</Sequence>
	);
	return (
		<div style={{position: 'absolute', left: 0, top: H - boxH, width: '100%', height: boxH, overflow: 'hidden', background: '#000'}}>
			{vid('zied_fix', 0, s(Z_END), 0)}
			{vid('ghada', s(Z_END), PROFS_V11_DUR - s(Z_END), G_SRC)}
		</div>
	);
};

// ------------------------------------------------ plans du centre
const Broll: React.FC<{src: string; trim: number; pos?: string; zoom?: number; blur?: number}> = ({src, trim, pos = '50% 50%', zoom = 1.05, blur = 0}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OffthreadVideo src={staticFile(`mozon/profs/${src}.mp4`)} muted trimBefore={s(trim)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${zoom + f * 0.0015})`, filter: blur ? `blur(${blur}px) brightness(0.7)` : undefined}} />
		</AbsoluteFill>
	);
};

/** Écran partagé : le centre descend par le haut, le prof glisse dans la moitié basse. */
const TopB: React.FC<{w: Win}> = ({w}) => {
	const f = useCurrentFrame() + s(w.a);
	const {H} = useLay();
	const p = env(f, s(w.a), s(w.b));
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: H / 2, transform: `translateY(${-(1 - p) * (H / 2)}px)`, overflow: 'hidden', borderBottom: `8px solid ${M.orange}`, boxShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>
			{w.clips.map((c, i) => {
				const from = s(c.at) - s(w.a);
				const end = i + 1 < w.clips.length ? s(w.clips[i + 1].at) - s(w.a) : s(w.b) - s(w.a) + 1;
				return (
					<Sequence key={i} from={from} durationInFrames={end - from}>
						<Broll src={c.src} trim={c.trim} pos={c.pos} zoom={c.zoom} />
						{null}
						{c.label ? (
							<div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center'}}>
								<Chip at={4} icon="pin" text={c.label} size={52} latin={c.latin} bg={M.orange} color={M.white} />
							</div>
						) : null}
					</Sequence>
				);
			})}
		</div>
	);
};

// ------------------------------------------------ textes
const Brand: React.FC = () => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const p = spring({frame: f - 4, fps: FPS, config: M.spring.soft});
	const out = 1 - easeI((f - (s(VOICE_END) - 8)) / 8);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 285 : 34, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.5) * out, transform: `translateY(${(1 - p) * -30}px)`}}>
			<div dir="ltr" style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(23,19,15,0.72)', color: M.white, fontFamily: F.latin, fontWeight: 800, fontSize: 34, padding: '12px 30px', borderRadius: 999, border: `3px solid ${M.orange}`}}>
				<span>Mikaels Institut</span>
				<span style={{color: M.orange}}>×</span>
				<span>Al Mozon Academy</span>
			</div>
		</div>
	);
};

/** Pastilles qui entrent l'une après l'autre (bas de la zone utile, au-dessus de l'interface Reels). */
const Chips: React.FC<{at: number; until: number; items: {t: string; icon?: Parameters<typeof Chip>[0]['icon']; latin?: boolean; bg?: string; color?: string}[]}> = ({at, until, items}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const A = s(at);
	const B = s(until);
	if (f < A || f > B) return null;
	const out = easeI((f - (B - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1040 : 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
			{items.map((it, i) => (
				<Chip key={i} at={A + i * 5} icon={it.icon} text={it.t} size={50} latin={it.latin} bg={it.bg} color={it.color} from={i % 2 ? 'left' : 'right'} />
			))}
		</div>
	);
};

/** A1 → A2 → B1 → B2 : « on t'accompagne étape par étape ». */
const Steps: React.FC<{at: number; until: number}> = ({at, until}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const A = s(at);
	const B = s(until);
	if (f < A || f > B) return null;
	const out = easeI((f - (B - OUT)) / OUT);
	const L = ['A1', 'A2', 'B1', 'B2'];
	return (
		<div dir="ltr" style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1070 : 580, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: 1 - out}}>
			{L.map((l, i) => {
				const p = spring({frame: f - A - i * 5, fps: FPS, config: M.spring.bouncy});
				const lit = f - A > i * 5 + 6;
				return (
					<React.Fragment key={l}>
						{i ? <span style={{color: M.white, fontFamily: F.latin, fontWeight: 900, fontSize: 46, opacity: Math.min(1, p * 1.5), textShadow: '0 4px 14px rgba(0,0,0,0.6)'}}>→</span> : null}
						<div style={{width: 128, height: 128, borderRadius: 30, background: lit ? M.orange : M.white, color: lit ? M.white : M.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.latin, fontWeight: 900, fontSize: 56, boxShadow: '0 14px 30px rgba(0,0,0,0.35)', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px) scale(${(0.7 + 0.3 * p) * (1 + Math.sin((f - A) / 9 + i) * 0.015)})`}}>{l}</div>
					</React.Fragment>
				);
			})}
		</div>
	);
};

/** Le numéro WhatsApp se compose au rythme de la voix (« 99 » … « 008 » … « 008 »). */
const WaNumber: React.FC = () => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const A = s(41.0 + G_OFF);
	if (f < A || f >= s(VOICE_END)) return null;
	const p = spring({frame: f - A, fps: FPS, config: M.spring.bouncy});
	const parts: [string, number][] = [['99', 41.97 + G_OFF], ['008', 42.52 + G_OFF], ['008', 43.47 + G_OFF]];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1050 : 560, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 60}px) scale(${(0.8 + 0.2 * p) * (1 + Math.sin((f - A) / 8) * 0.02)})`}}>
			<div dir="ltr" style={{display: 'flex', alignItems: 'center', gap: 22, background: '#25D366', color: M.white, borderRadius: 999, padding: '16px 46px 18px 32px', border: `6px solid ${M.white}`, boxShadow: '0 18px 40px rgba(0,0,0,0.4)'}}>
				<Icon k="wa" size={92} color={M.white} />
				{parts.map(([t, at], i) => {
					const q = spring({frame: f - s(at) + 3, fps: FPS, config: M.spring.snappy});
					return (
						<span key={i} style={{fontFamily: F.latin, fontWeight: 900, fontSize: 92, letterSpacing: 2, display: 'inline-block', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * 30}px) scale(${0.7 + 0.3 * q})`}}>{t}</span>
					);
				})}
			</div>
		</div>
	);
};

const Flash: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const A = s(at);
	if (f < A || f > A + 6) return null;
	return <AbsoluteFill style={{background: M.white, opacity: 0.55 * (1 - (f - A) / 6), pointerEvents: 'none'}} />;
};

// ------------------------------------------------ V9 : carte « 6 langues » au passage Zied → Ghada
const LC_A = Z_END - 0.45; // début de la carte (s)
const LC_DUR = 2.3; // durée (s)
const LC_LANGS: {k: FlagK; n: string}[] = [
	{k: 'de', n: 'Allemand'},
	{k: 'gb', n: 'Anglais'},
	{k: 'fr', n: 'Français'},
	{k: 'es', n: 'Espagnol'},
	{k: 'it', n: 'Italien'},
	{k: 'cn', n: 'Chinois'},
];
const LangCard: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, vertical} = useLay();
	const D = s(LC_DUR);
	const inP = spring({frame: f, fps: FPS, config: M.spring.snappy});
	const out = interpolate(f, [D - 7, D], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cx = W / 2;
	const cy = vertical ? H * 0.58 : H * 0.54;
	const RX = vertical ? 380 : 380;
	const RY = vertical ? 500 : 330;
	const fw = vertical ? 220 : 170;
	const lw = vertical ? 420 : 340;
	const lp = spring({frame: f - 2, fps: FPS, config: M.spring.bouncy});
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `scale(${(0.92 + 0.08 * inP) * (1 + out * 0.06)})`, clipPath: `circle(${Math.min(1, inP * 1.1) * 150}% at 50% 50%)`}}>
			<Mesh />
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 300 : 36, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: Math.min(1, inP * 1.5), fontFamily: F.display, fontWeight: 900, fontSize: vertical ? 84 : 64, color: M.ink}}>
				<span style={{fontFamily: F.latin}}>
					<span style={{color: M.orange}}>6</span> langues
				</span>
				<span style={{color: M.orange}}>·</span>
				<span dir="rtl" style={{fontFamily: F.body}}>رادس</span>
			</div>
			<div style={{position: 'absolute', left: cx - lw / 2, top: cy - lw / 2, width: lw, height: lw, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${(0.5 + 0.5 * lp) * (1 + Math.sin(f / 10) * 0.015)})`, opacity: Math.min(1, lp * 1.6)}}>
				<Img src={staticFile('mozon/logo.png')} style={{width: '100%'}} />
			</div>
			{LC_LANGS.map((l, i) => {
				const ang = -Math.PI / 2 + (i * 2 * Math.PI) / LC_LANGS.length + f * 0.004;
				const q = spring({frame: f - 4 - i * 3, fps: FPS, config: M.spring.bouncy});
				const x = cx + Math.cos(ang) * RX * (0.4 + 0.6 * q);
				const y = cy + Math.sin(ang) * RY * (0.4 + 0.6 * q);
				return (
					<div key={l.k} style={{position: 'absolute', left: x - fw / 2, top: y - fw / 3 - 20, width: fw, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, q * 1.6), transform: `scale(${0.4 + 0.6 * q}) rotate(${(1 - q) * -12}deg)`}}>
						<div style={{borderRadius: 14, overflow: 'hidden', boxShadow: '0 12px 28px rgba(0,0,0,0.25)', border: `5px solid ${M.white}`, lineHeight: 0}}>
							<Flag k={l.k} w={fw} wave={Math.sin((f + i * 9) / 12) * 0.5} />
						</div>
						<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: vertical ? 40 : 34, color: M.ink, background: M.white, borderRadius: 999, padding: '4px 18px', boxShadow: '0 6px 14px rgba(0,0,0,0.12)'}}>{l.n}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ------------------------------------------------ la vidéo
const Film: React.FC = () => {
	const {vertical, H} = useLay();
	const ctaFrom = s(VOICE_END);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Prof />
			{WIN.map((w, i) => (
				<Sequence key={i} from={s(w.a)} durationInFrames={s(w.b) - s(w.a) + 1}>
					<TopB w={w} />
				</Sequence>
			))}
			<Flash at={Z_END - 0.2} />

			{/* textes */}
			<Brand />
			<Chips at={1.1} until={3.2} items={[{t: "Prof d'allemand", icon: 'book', latin: true}]} />
			<Chips at={3.3} until={6.4} items={[{t: 'Ausbildung', icon: 'compass', latin: true}, {t: 'Travail en Allemagne', icon: 'folder', latin: true}]} />
			<Chips at={6.5} until={8.4} items={[{t: 'Regroupement familial', icon: 'people', latin: true}]} />
			<Steps at={13.0} until={15.7} />
			<Chips at={23.1} until={25.6} items={[{t: 'Al Mozon Academy · رادس', icon: 'pin'}]} />
			<Sequence from={s(20.1 + G_OFF)} durationInFrames={s(22.6 + G_OFF) - s(20.1 + G_OFF)}>
				<Stamp at={0} text="Réserve ta place" y={vertical ? 1040 : 560} size={62} icon="check" />
			</Sequence>
			<Chips at={38.92 + G_OFF} until={40.92 + G_OFF} items={[{t: 'Test de niveau gratuit', icon: 'check', latin: true, bg: M.orange, color: M.white}, {t: 'Formulaire sur notre page', icon: 'doc', latin: true}]} />
			<WaNumber />
			<Sequence from={s(LC_A)} durationInFrames={s(LC_DUR)}>
				<LangCard />
			</Sequence>

			{/* écran final */}
			<Sequence from={ctaFrom} durationInFrames={PROFS_V11_DUR - ctaFrom}>
				<CtaScene dur={PROFS_V11_DUR - ctaFrom} place="رادس · Mikaels Institut × Al Mozon" />
			</Sequence>

			<MGrade />
			<Grain />
			<Vignette a={0.35} />

			{/* son */}
			<Audio src={staticFile('mozon/profs/voix_profs_v6.wav')} />
			<Bed8 voice={[[0, ctaFrom]]} dur={PROFS_V11_DUR} hi={0.2} lo={0.045} />
			{/* V3 : plus de whoosh/swipe sur les plans du centre (demande client) */}
			{/* passage Zied → Ghada : petit effet sonore (demande client) */}
			<Sfx at={s(LC_A)} s="whoosh" v={0.32} />
			<Sfx at={s(LC_A) + 3} s="impact" v={0.22} />
			{LC_LANGS.map((_, i) => (
				<Sfx key={i} at={s(LC_A) + 4 + i * 3} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.12} />
			))}
			<Sfx at={s(LC_A + LC_DUR) - 6} s="swipe" v={0.18} />
			{[1.1, 3.3, 6.5, 23.1, 38.92 + G_OFF].map((t, i) => (
				<Sfx key={i} at={s(t)} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.18} />
			))}
			{[13.0].map((t, i) => (
				<Sfx key={i} at={s(t)} s="tick" v={0.18} />
			))}
			<Sfx at={s(20.1 + G_OFF)} s="hit" v={0.18} />
			{[41.97 + G_OFF, 42.52 + G_OFF, 43.47 + G_OFF].map((t, i) => (
				<Sfx key={i} at={s(t)} s="coin" v={0.12} />
			))}
		</AbsoluteFill>
	);
};

export const PROFS_V11_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZ-profs-allemand-v11-${fmt}`, fmt, dur: PROFS_V11_DUR}));

export const ProfsV11Video: React.FC<{id: string}> = ({id}) => {
	const e = PROFS_V11_VIDEOS.find((v) => v.id === id)!;
	return (
		<FmtProvider fmt={e.fmt}>
			<Film />
		</FmtProvider>
	);
};
