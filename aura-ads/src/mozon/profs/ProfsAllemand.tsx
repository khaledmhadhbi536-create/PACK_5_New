import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F, FPS} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Bed8} from '../../v8/sound8';
import {Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Icon, MGrade, Sfx, Stamp, useLay} from '../Mozon';
import {M} from '../themeMozon';

/**
 * Al Mozon × Mikaels · « 2 profs d'allemand » : Zied (0 → 20,5 s) puis Ghada (6,7 → 20,1 s et 36,3 s → fin).
 * La voix ne coupe jamais (piste unique voix_profs.wav, 3 morceaux coupés dans les silences, volume égalisé).
 * Plans du centre de 1 à 3 s : soit écran partagé (prof en haut, centre en bas), soit plein écran (carte flottante),
 * dans l'ordre de l'arrivée : rue → façade → portail qui s'ouvre → on entre → la villa.
 * Skill remotion-motion-graphics : ressorts, entrées décalées, sorties plus rapides, étalonnage + grain + vignette.
 */

const s = (sec: number) => Math.round(sec * FPS);

// ------------------------------------------------ montage (secondes sur la piste voix)
const Z_END = 20.47; // fin du morceau Zied
const G1_END = 33.9; // fin du 1er morceau Ghada (source 6,72 → 20,15)
const VOICE_END = 41.95; // fin du 2e morceau Ghada (source 36,32 → 44,37)
const CTA = 3.4;
export const PROFS_DUR = s(VOICE_END + CTA);

type Ev = {k: 'split' | 'full'; a: number; b: number; src: string; trim: number; pos?: string; zoom?: number; label?: string; latin?: boolean};
const EV: Ev[] = [
	{k: 'split', a: 8.45, b: 10.1, src: 'carte', trim: 1.5, pos: '50% 40%', zoom: 1.55}, // « tu rêves de l'Allemagne »
	{k: 'full', a: 10.12, b: 11.2, src: 'rue', trim: 0.6, label: 'رادس'}, // « ici, chez Al Mozon »
	{k: 'full', a: 11.2, b: 12.5, src: 'entree', trim: 4.6, pos: '50% 0%', label: 'Al Mozon Academy', latin: true}, // l'enseigne
	{k: 'full', a: 15.75, b: 18.2, src: 'entree', trim: 9.6, label: 'أهلا بيك'}, // le portail s'ouvre
	{k: 'full', a: 20.25, b: 21.4, src: 'entree', trim: 13.4}, // on entre → Ghada
	{k: 'split', a: 26.4, b: 28.6, src: 'carte', trim: 13, pos: '50% 50%', zoom: 1.15}, // la carte du monde
	{k: 'split', a: 30.4, b: 33.5, src: 'entree', trim: 15.8, pos: '50% 60%'}, // la villa
];

const IN = 8;
const OUT = 6;
const easeO = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeI = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** 0 → 1 → 0 autour d'une fenêtre [a, b] (images) : entrée en IN images, sortie plus rapide en OUT. */
const env = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.min(easeO((f - a) / IN), 1 - easeI((f - (b - OUT)) / OUT)));
const splitAt = (f: number) => Math.max(0, ...EV.filter((e) => e.k === 'split').map((e) => env(f, s(e.a), s(e.b))));

// ------------------------------------------------ les profs (image seule, la voix est à part)
const Prof: React.FC = () => {
	const f = useCurrentFrame();
	const {H, vertical} = useLay();
	const sp = splitAt(f);
	const boxH = H - sp * (H / 2);
	const y0 = vertical ? 50 : 30;
	const zied = f < s(Z_END);
	const pos = `50% ${y0 - sp * (vertical ? (zied ? 44 : 28) : zied ? 22 : 12)}%`;
	const push = 1.02 + (f % 300) * 0.00012;
	const vid = (src: string, from: number, dur: number, srcStart: number) => (
		<Sequence from={from} durationInFrames={dur}>
			<OffthreadVideo src={staticFile(`mozon/profs/${src}.mp4`)} muted trimBefore={s(srcStart)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${push})`}} />
		</Sequence>
	);
	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: boxH, overflow: 'hidden', background: '#000'}}>
			{vid('zied', 0, s(Z_END), 0)}
			{vid('ghada', s(Z_END), s(G1_END) - s(Z_END), 6.72)}
			{vid('ghada', s(G1_END), PROFS_DUR - s(G1_END), 36.32)}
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

/** Écran partagé : le centre monte par le bas pendant que le prof remonte en haut. */
const SplitB: React.FC<{e: Ev}> = ({e}) => {
	const f = useCurrentFrame() + s(e.a);
	const {H} = useLay();
	const p = env(f, s(e.a), s(e.b));
	return (
		<div style={{position: 'absolute', left: 0, top: H / 2, width: '100%', height: H / 2, transform: `translateY(${(1 - p) * (H / 2)}px)`, overflow: 'hidden', borderTop: `8px solid ${M.orange}`}}>
			<Broll src={e.src} trim={e.trim} pos={e.pos} zoom={e.zoom} />
		</div>
	);
};

/** Plein écran : carte 16:9 nette sur le même plan flouté (les rushes sont horizontaux). */
const FullB: React.FC<{e: Ev}> = ({e}) => {
	const lf = useCurrentFrame();
	const f = lf + s(e.a);
	const {W, H, vertical} = useLay();
	const p = env(f, s(e.a), s(e.b));
	const sp = spring({frame: lf, fps: FPS, config: M.spring.snappy});
	const cw = W * 0.94;
	const ch = (cw * 9) / 16;
	const cy = vertical ? H * 0.4 : H * 0.42;
	return (
		<AbsoluteFill style={{opacity: Math.min(1, p * 1.4)}}>
			<Broll src={e.src} trim={e.trim} pos={e.pos} zoom={1.35} blur={28} />
			<div style={{position: 'absolute', left: (W - cw) / 2, top: cy - ch / 2, width: cw, height: ch, borderRadius: 34, overflow: 'hidden', border: `6px solid ${M.white}`, boxShadow: '0 30px 70px rgba(0,0,0,0.5)', transform: `translateY(${(1 - sp) * 90}px) scale(${(0.86 + 0.14 * sp) * (1 + Math.sin(lf / 20) * 0.006)}) rotate(${(1 - sp) * -3}deg)`}}>
				<Broll src={e.src} trim={e.trim} pos={e.pos} zoom={e.zoom ?? 1.04} />
			</div>
			{e.label ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: cy + ch / 2 + 40, display: 'flex', justifyContent: 'center'}}>
					<Chip at={4} icon="pin" text={e.label} size={56} latin={e.latin} bg={M.orange} color={M.white} />
				</div>
			) : null}
		</AbsoluteFill>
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
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1040 : H - 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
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
		<div dir="ltr" style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1070 : H - 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: 1 - out}}>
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
	const A = s(38.6);
	if (f < A || f >= s(VOICE_END)) return null;
	const p = spring({frame: f - A, fps: FPS, config: M.spring.bouncy});
	const parts: [string, number][] = [['99', 39.55], ['008', 40.1], ['008', 41.05]];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1050 : H - 300, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 60}px) scale(${(0.8 + 0.2 * p) * (1 + Math.sin((f - A) / 8) * 0.02)})`}}>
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

// ------------------------------------------------ la vidéo
const Film: React.FC = () => {
	const {vertical, H} = useLay();
	const ctaFrom = s(VOICE_END);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Prof />
			{EV.map((e, i) => (
				<Sequence key={i} from={s(e.a)} durationInFrames={s(e.b) - s(e.a) + 1}>
					{e.k === 'split' ? <SplitB e={e} /> : <FullB e={e} />}
				</Sequence>
			))}
			<Flash at={Z_END - 0.2} />

			{/* textes */}
			<Brand />
			<Chips at={1.1} until={3.2} items={[{t: "Prof d'allemand", icon: 'book', latin: true}]} />
			<Chips at={3.3} until={6.4} items={[{t: 'Ausbildung', icon: 'compass', latin: true}, {t: 'Travail en Allemagne', icon: 'folder', latin: true}]} />
			<Chips at={6.5} until={8.4} items={[{t: 'Regroupement familial', icon: 'people', latin: true}]} />
			<Steps at={13.0} until={15.7} />
			<Chips at={18.6} until={20.3} items={[{t: 'تخدم', icon: 'folder'}, {t: 'تقرا', icon: 'book'}]} />
			<Chips at={23.9} until={26.3} items={[{t: 'Al Mozon Academy · رادس', icon: 'pin'}]} />
			<Sequence from={s(33.85)} durationInFrames={s(36.4) - s(33.85)}>
				<Stamp at={0} text="Réserve ta place" y={vertical ? 1040 : H - 330} size={62} icon="check" />
			</Sequence>
			<Chips at={36.5} until={38.5} items={[{t: 'Test de niveau gratuit', icon: 'check', latin: true, bg: M.orange, color: M.white}, {t: 'Formulaire sur notre page', icon: 'doc', latin: true}]} />
			<WaNumber />

			{/* écran final */}
			<Sequence from={ctaFrom} durationInFrames={PROFS_DUR - ctaFrom}>
				<CtaScene dur={PROFS_DUR - ctaFrom} place="رادس · Mikaels Institut × Al Mozon" />
			</Sequence>

			<MGrade />
			<Grain />
			<Vignette a={0.35} />

			{/* son */}
			<Audio src={staticFile('mozon/profs/voix_profs.wav')} />
			<Bed8 voice={[[0, ctaFrom]]} dur={PROFS_DUR} hi={0.22} lo={0.06} />
			{EV.map((e, i) => (
				<React.Fragment key={i}>
					<Sfx at={s(e.a)} s={e.k === 'split' ? 'swipe' : 'whoosh'} v={0.35} />
					<Sfx at={s(e.b) - 4} s="swipe" v={0.2} />
				</React.Fragment>
			))}
			<Sfx at={s(Z_END - 0.2)} s="impact" v={0.3} />
			{[1.1, 3.3, 3.45, 6.5, 18.6, 18.75, 23.9, 36.5, 36.65].map((t, i) => (
				<Sfx key={i} at={s(t)} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.35} />
			))}
			{[13.0, 13.17, 13.33, 13.5].map((t, i) => (
				<Sfx key={i} at={s(t)} s="tick" v={0.35} />
			))}
			<Sfx at={s(33.85)} s="hit" v={0.35} />
			{[39.55, 40.1, 41.05].map((t, i) => (
				<Sfx key={i} at={s(t)} s="coin" v={0.3} />
			))}
		</AbsoluteFill>
	);
};

export const PROFS_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZ-profs-allemand-${fmt}`, fmt, dur: PROFS_DUR}));

export const ProfsVideo: React.FC<{id: string}> = ({id}) => {
	const e = PROFS_VIDEOS.find((v) => v.id === id)!;
	return (
		<FmtProvider fmt={e.fmt}>
			<Film />
		</FmtProvider>
	);
};
