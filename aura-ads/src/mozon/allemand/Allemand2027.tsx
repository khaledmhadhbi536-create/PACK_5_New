import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {F, FPS} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Mesh, Sfx, Stamp, useLay} from '../Mozon';
import {Flag} from '../langues/Flags';
import {M} from '../themeMozon';

/**
 * Al Mozon × Mikaels · Allemand · « Nouvelle année 2027 · Session de janvier » (V1).
 * Concept : persona « celui qui repousse depuis un an » × angle « résolution du Nouvel An » :
 * « 2026 est passé et tu dis encore : l'an prochain je commence l'allemand ? L'an prochain, c'est maintenant. »
 * Voix : Gemini TTS Fenrir (gemini-3.8-flash-tts), une seule prise : public/mozon/allemand2027/voix.wav
 * (prise.wav 20,55 + 0,5 s → fin ; le début de la prise, où le modèle lit les consignes, est coupé).
 * Infos client : session 4 et 10 janvier 2027 ; soir 18h-21h ; week-end samedi & dimanche 9h-13h ;
 * accéléré lundi → vendredi 14h-17h. Signature : « تنجح ولا تنجح ». Aucun nom de prof à l'écran.
 * Plans : visite2 (centre, classes, profs, élèves), plaque, salles « Raum Berlin / Dortmund », Ghada (image seule), MVI_9220 (prof en classe, formule accélérée).
 * Pas de plan avec un drapeau d'une autre langue (carte du monde et salle italienne écartées), pas de couverture de livre (marques).
 */

const s = (sec: number) => Math.round(sec * FPS);
const VOICE_END = 36.77;
const CTA_AT = 29.95;
export const ALLEMAND_2027_DUR = s(VOICE_END + 2.0);

const OUT = 6;
const easeI = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ------------------------------------------------ plans
const V: React.FC<{src: string; from?: number; rate?: number; pos?: string; pos45?: string; zoom?: number; drift?: number}> = ({src, from = 0, rate = 1, pos = '50% 50%', pos45, zoom = 1.04, drift = 0.0009}) => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo src={staticFile(src)} muted trimBefore={s(from)} playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: vertical ? pos : pos45 ?? pos, transform: `scale(${zoom + f * drift})`, transformOrigin: '50% 45%'}} />
		</AbsoluteFill>
	);
};

/** Plan paysage basse définition : fond flouté + vidéo dans un cadre arrondi (pas d'agrandissement flou plein écran). */
const Framed: React.FC<{src: string; rate?: number}> = ({src, rate = 1}) => {
	const f = useCurrentFrame();
	const {W, vertical} = useLay();
	const p = spring({frame: f, fps: FPS, config: M.spring.snappy});
	const w = W - 70;
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(0.55)', transform: 'scale(1.2)'}} />
			<div style={{position: 'absolute', left: 35, top: vertical ? 640 : 330, width: w, height: (w * 9) / 16, borderRadius: 34, overflow: 'hidden', border: `6px solid ${M.white}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)', transform: `scale(${0.9 + 0.1 * p + f * 0.0006})`, opacity: Math.min(1, p * 1.5)}}>
				<OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</div>
		</AbsoluteFill>
	);
};

/** Photo paysage (plaques des salles) : fond flouté + photo entière dans un cadre, léger zoom. */
const Photo: React.FC<{src: string; pos?: string}> = ({src, pos = '50% 50%'}) => {
	const f = useCurrentFrame();
	const {W, vertical} = useLay();
	const p = spring({frame: f, fps: FPS, config: M.spring.snappy});
	const w = W - 70;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px) brightness(0.6)', transform: 'scale(1.2)'}} />
			<div style={{position: 'absolute', left: 35, top: vertical ? 420 : 150, width: w, height: w * 0.555, borderRadius: 34, overflow: 'hidden', border: `6px solid ${M.white}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)', opacity: Math.min(1, p * 1.5), transform: `scale(${0.92 + 0.08 * p})`}}>
				<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.85 + f * 0.003})`, transformOrigin: pos}} />
			</div>
		</AbsoluteFill>
	);
};

const Cut: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const a = s(at);
	if (f < a || f > a + 5) return null;
	return <AbsoluteFill style={{background: M.white, opacity: 0.38 * (1 - (f - a) / 5), pointerEvents: 'none'}} />;
};

// ------------------------------------------------ textes
const Brand: React.FC = () => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const p = spring({frame: f - 3, fps: FPS, config: M.spring.soft});
	const out = 1 - easeI((f - (s(CTA_AT) - 8)) / 8);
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

/** Accroche : « 2026 » énorme, barré à la fin de la phrase, puis « 2027 » qui tombe avec des confettis. */
const YearFlip: React.FC = () => {
	const f = useCurrentFrame();
	const {vertical, W} = useLay();
	const FLIP = s(3.15);
	const END = s(4.75);
	if (f > END) return null;
	const p = spring({frame: f - 1, fps: FPS, config: M.spring.bouncy});
	const strike = interpolate(f, [s(2.55), s(2.95)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: M.ease.out});
	const old = interpolate(f, [FLIP - 2, FLIP + 5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const q = spring({frame: f - FLIP, fps: FPS, config: M.spring.bouncy});
	const out = easeI((f - (END - OUT)) / OUT);
	const top = vertical ? 470 : 170;
	const size = vertical ? 260 : 210;
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.5) * old, transform: `scale(${(0.7 + 0.3 * p) * (1 - (1 - old) * 0.2)}) rotateX(${(1 - old) * 80}deg)`}}>
				<div style={{position: 'relative', fontFamily: F.latin, fontWeight: 900, fontSize: size, color: M.white, letterSpacing: 6, lineHeight: 1, textShadow: '0 12px 40px rgba(0,0,0,0.6)'}}>
					2026
					<div style={{position: 'absolute', left: -10, top: '52%', height: 22, width: `${strike * 104}%`, background: M.orange, borderRadius: 12, transform: 'rotate(-6deg)', boxShadow: '0 6px 18px rgba(0,0,0,0.4)'}} />
				</div>
			</div>
			{f >= FLIP - 1 ? (
				<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: Math.min(1, q * 1.6) * (1 - out), transform: `translateY(${(1 - q) * -160}px) scale(${0.6 + 0.4 * q})`}}>
					<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: size * 1.08, color: M.orange, letterSpacing: 6, lineHeight: 1, textShadow: `0 0 50px ${M.glow}, 0 12px 40px rgba(0,0,0,0.6)`, WebkitTextStroke: `6px ${M.white}`}}>2027</div>
				</div>
			) : null}
			{f >= FLIP
				? Array.from({length: 46}).map((_, i) => {
						const t = (f - FLIP) / FPS;
						const ang = random(`a${i}`) * Math.PI * 2;
						const v = 500 + random(`v${i}`) * 900;
						const x = W / 2 + Math.cos(ang) * v * t;
						const y = top + size * 0.5 + Math.sin(ang) * v * t * 0.8 + 900 * t * t;
						const col = [M.orange, M.white, '#FFCE00', '#DD0000', '#000000'][i % 5];
						return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18, height: 30, background: col, borderRadius: 4, opacity: Math.max(0, 1 - t / 1.4) * (1 - out), transform: `rotate(${t * 720 * (random(`r${i}`) - 0.5)}deg)`}} />;
					})
				: null}
		</>
	);
};

/** Sous-titre derja (gros, centré dans la zone sûre). */
const Sub: React.FC<{at: number; until: number; t: string; latin?: boolean; y?: number}> = ({at, until, t, latin, y}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const p = spring({frame: f - a, fps: FPS, config: M.spring.snappy});
	const out = easeI((f - (b - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: y ?? (vertical ? 1090 : H - 300), display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6) * (1 - out), transform: `translateY(${(1 - p) * 40 + out * 20}px) scale(${0.9 + 0.1 * p})`}}>
			<div dir={latin ? 'ltr' : 'rtl'} style={{background: 'rgba(23,19,15,0.8)', borderRadius: 28, padding: '14px 34px 18px', borderBottom: `6px solid ${M.orange}`, fontFamily: latin ? F.latin : F.body, fontWeight: 900, fontSize: latin ? 50 : 58, color: M.white, lineHeight: 1.35, textAlign: 'center', boxShadow: '0 16px 36px rgba(0,0,0,0.4)'}}>{t}</div>
		</div>
	);
};

type ChipT = {t: string; icon?: Parameters<typeof Chip>[0]['icon']; latin?: boolean; bg?: string; color?: string};
const Chips: React.FC<{at: number; until: number; items: ChipT[]; y?: number; gap?: number}> = ({at, until, items, y, gap = 0.2}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const out = easeI((f - (b - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y ?? (vertical ? 1000 : H - 400), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
			{items.map((it, i) => (
				<Chip key={i} at={a + s(gap) * i} icon={it.icon} text={it.t} size={50} latin={it.latin} bg={it.bg} color={it.color} from={i % 2 ? 'left' : 'right'} />
			))}
		</div>
	);
};

/** Titre « SESSION JANVIER 2027 » + drapeau allemand. */
const SessionTitle: React.FC<{at: number; until: number}> = ({at, until}) => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const p = spring({frame: f - a, fps: FPS, config: M.spring.bouncy});
	const q = spring({frame: f - a - 6, fps: FPS, config: M.spring.snappy});
	const out = easeI((f - (b - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 420 : 140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: 1 - out, transform: `translateY(${-out * 30}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 20, opacity: Math.min(1, p * 1.5), transform: `scale(${0.7 + 0.3 * p})`}}>
				<div style={{borderRadius: 10, overflow: 'hidden', border: `4px solid ${M.white}`, lineHeight: 0, boxShadow: '0 10px 24px rgba(0,0,0,0.4)'}}>
					<Flag k="de" w={vertical ? 96 : 90} wave={Math.sin(f / 10) * 0.6} />
				</div>
				<div dir="ltr" style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 76 : 70, color: M.white, letterSpacing: 1, textShadow: '0 8px 30px rgba(0,0,0,0.6)'}}>
					SESSION <span style={{color: M.orange}}>JANVIER</span>
				</div>
			</div>
			<div dir="ltr" style={{background: M.orange, color: M.white, borderRadius: 999, padding: '8px 40px', border: `5px solid ${M.white}`, fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 64 : 54, boxShadow: '0 14px 34px rgba(0,0,0,0.4)', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * 50}px)`}}>
				Cours d'allemand · 2027
			</div>
		</div>
	);
};

/** Deux cartes calendrier : 4 janvier, 10 janvier. */
const Dates: React.FC<{at: number; second: number; until: number}> = ({at, second, until}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const out = easeI((f - (b - OUT)) / OUT);
	const card = (day: string, from: number, i: number) => {
		const p = spring({frame: f - from, fps: FPS, config: M.spring.bouncy});
		if (f < from) return null;
		return (
			<div key={day} style={{width: vertical ? 330 : 290, borderRadius: 34, overflow: 'hidden', background: M.white, boxShadow: '0 22px 50px rgba(0,0,0,0.45)', opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 120}px) rotate(${(1 - p) * (i ? 10 : -10) + (i ? 3 : -3)}deg) scale(${0.6 + 0.4 * p})`}}>
				<div style={{background: M.orange, color: M.white, fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 44 : 38, textAlign: 'center', padding: '12px 0'}}>JANVIER</div>
				<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 190 : 160, color: M.ink, textAlign: 'center', lineHeight: 1.05}}>{day}</div>
				<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: vertical ? 38 : 32, color: M.ink, opacity: 0.6, textAlign: 'center', paddingBottom: 14}}>2027</div>
			</div>
		);
	};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 1010 : H * 0.5, display: 'flex', justifyContent: 'center', gap: 50, opacity: 1 - out}}>
			{card('4', a, 0)}
			{card('10', s(second), 1)}
		</div>
	);
};

/** Carte d'une formule : icône, nom, jours, horaire. */
const Formula: React.FC<{at: number; until: number; n: string; title: string; days: string; hours: string; icon: Parameters<typeof Chip>[0]['icon']}> = ({at, until, n, title, days, hours}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const p = spring({frame: f - a, fps: FPS, config: M.spring.snappy});
	const q = spring({frame: f - a - 7, fps: FPS, config: M.spring.bouncy});
	const out = easeI((f - (b - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: vertical ? 960 : H - 520, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, p * 1.5) * (1 - out), transform: `translateX(${(1 - p) * 160 - out * 120}px)`}}>
			<div dir="ltr" style={{width: '100%', maxWidth: 900, background: 'rgba(23,19,15,0.84)', borderRadius: 36, border: `4px solid ${M.orange}`, padding: '26px 34px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 24px 50px rgba(0,0,0,0.45)'}}>
				<div style={{width: 120, height: 120, borderRadius: 30, background: M.orange, color: M.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.latin, fontWeight: 900, fontSize: 76, flexShrink: 0}}>{n}</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
					<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 62 : 54, color: M.white, lineHeight: 1.05}}>{title}</div>
					<div style={{fontFamily: F.latin, fontWeight: 700, fontSize: vertical ? 38 : 34, color: M.white, opacity: 0.85}}>{days}</div>
				</div>
			</div>
			<div dir="ltr" style={{marginTop: -18, background: M.white, color: M.ink, borderRadius: 999, padding: '10px 40px', fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 70 : 60, boxShadow: '0 16px 34px rgba(0,0,0,0.35)', opacity: Math.min(1, q * 1.6), transform: `scale(${0.6 + 0.4 * q})`}}>
				{hours}
			</div>
		</div>
	);
};

/** « 3 formules » : trois pastilles qui tombent. */
const ThreeFormulas: React.FC<{at: number; until: number}> = ({at, until}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const p = spring({frame: f - a, fps: FPS, config: M.spring.bouncy});
	const out = easeI((f - (b - OUT)) / OUT);
	const items = ['Soir', 'Week-end', 'Accéléré'];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 700 : H * 0.3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: 1 - out}}>
			<div dir="ltr" style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 120 : 100, color: M.white, textShadow: '0 10px 34px rgba(0,0,0,0.6)', opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + 0.4 * p})`}}>
				<span style={{color: M.orange}}>3</span> formules
			</div>
			<div style={{display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center'}}>
				{items.map((t, i) => {
					const q = spring({frame: f - a - 6 - i * 5, fps: FPS, config: M.spring.bouncy});
					return (
						<div key={t} style={{background: i === 1 ? M.orange : M.white, color: i === 1 ? M.white : M.ink, borderRadius: 999, padding: '12px 34px', fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 48 : 42, boxShadow: '0 12px 28px rgba(0,0,0,0.35)', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * -90}px) rotate(${(1 - q) * 14}deg)`}}>{t}</div>
					);
				})}
			</div>
		</div>
	);
};

/** Carte stylisée (pas de vraie carte ni de logo tiers) : routes, mer, épingle « Al Mozon Academy · رادس ». */
const MapCard: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, vertical} = useLay();
	const inP = spring({frame: f, fps: FPS, config: M.spring.snappy});
	const pin = spring({frame: f - 6, fps: FPS, config: M.spring.bouncy});
	const cx = W / 2;
	const cy = vertical ? H * 0.5 : H * 0.5;
	const roads = [
		`M -50 ${cy - 260} C ${W * 0.3} ${cy - 200}, ${W * 0.55} ${cy - 330}, ${W + 50} ${cy - 250}`,
		`M -50 ${cy + 120} C ${W * 0.35} ${cy + 60}, ${W * 0.6} ${cy + 170}, ${W + 50} ${cy + 90}`,
		`M ${W * 0.22} -50 C ${W * 0.3} ${H * 0.3}, ${W * 0.18} ${H * 0.6}, ${W * 0.28} ${H + 50}`,
		`M ${W * 0.62} -50 C ${W * 0.55} ${H * 0.35}, ${W * 0.66} ${H * 0.62}, ${W * 0.58} ${H + 50}`,
		`M -50 ${cy + 420} L ${W + 50} ${cy + 360}`,
	];
	const draw = interpolate(f, [0, 22], [1, 0], {extrapolateRight: 'clamp', easing: M.ease.out});
	return (
		<AbsoluteFill style={{background: '#F4EEE4', transform: `scale(${1.08 - 0.08 * inP})`, clipPath: `circle(${Math.min(1, inP * 1.1) * 150}% at 50% 50%)`}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<path d={`M ${W * 0.78} -10 C ${W * 0.74} ${H * 0.3}, ${W * 0.86} ${H * 0.55}, ${W * 0.8} ${H + 10} L ${W + 10} ${H + 10} L ${W + 10} -10 Z`} fill="#BFDDEB" />
				{Array.from({length: 12}).map((_, i) => (
					<rect key={i} x={(random(`bx${i}`) * 0.7) * W} y={random(`by${i}`) * H} width={60 + random(`bw${i}`) * 90} height={40 + random(`bh${i}`) * 70} rx={10} fill="#E6DCCB" />
				))}
				{roads.map((d, i) => (
					<path key={i} d={d} stroke={i < 2 ? M.white : '#FFFFFF'} strokeWidth={i < 2 ? 34 : 22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
				))}
			</svg>
			{[0, 1].map((k) => {
				const t = ((f + k * 14) % 28) / 28;
				return <div key={k} style={{position: 'absolute', left: cx - 120, top: cy - 30, width: 240, height: 80, borderRadius: '50%', border: `6px solid ${M.orange}`, opacity: (1 - t) * pin, transform: `scale(${0.3 + t * 1.4})`}} />;
			})}
			<div style={{position: 'absolute', left: cx - 75, top: cy - 190 - (1 - pin) * 300, width: 150, height: 190, opacity: Math.min(1, pin * 2)}}>
				<svg viewBox="0 0 100 130" width={150} height={190}>
					<path d="M50 128 C50 128 6 74 6 46 A44 44 0 1 1 94 46 C94 74 50 128 50 128 Z" fill={M.orange} stroke="#fff" strokeWidth={5} />
					<circle cx={50} cy={46} r={20} fill="#fff" />
				</svg>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: cy + 80, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, pin * 1.6), transform: `translateY(${(1 - pin) * 40}px)`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, background: M.ink, color: M.white, borderRadius: 999, padding: '12px 34px', fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 50 : 44, boxShadow: '0 14px 30px rgba(0,0,0,0.3)'}}>
					<Img src={staticFile('mozon/logo_blanc.png')} style={{height: vertical ? 56 : 48}} />
					Al Mozon Academy
				</div>
				<div dir="rtl" style={{fontFamily: F.body, fontWeight: 900, fontSize: vertical ? 84 : 70, color: M.orange}}>رادس</div>
			</div>
		</AbsoluteFill>
	);
};

/** Signature finale « تنجح ولا تنجح » posée sur l'écran WhatsApp. */
const Signature: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const a = s(at);
	if (f < a) return null;
	const p = spring({frame: f - a, fps: FPS, config: M.spring.bouncy});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 300 : 40, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `scale(${0.5 + 0.5 * p}) rotate(${(1 - p) * -8 - 2}deg)`}}>
			<div dir="rtl" style={{background: M.orange, color: M.white, fontFamily: F.body, fontWeight: 900, fontSize: vertical ? 88 : 74, padding: '10px 46px 18px', borderRadius: 26, border: `6px solid ${M.white}`, boxShadow: `0 18px 40px rgba(0,0,0,0.35), 0 0 60px ${M.glow}`}}>تنجح ولا تنجح</div>
		</div>
	);
};

// ------------------------------------------------ la vidéo
const V2 = 'mozon/visite2.mp4';
const CUTS = [1.75, 3.15, 4.75, 5.9, 7.0, 8.5, 10.2, 11.95, 12.75, 13.85, 15.65, 17.05, 18.45, 19.25, 20.6, 23.25, 26.05, 27.3];

const Film: React.FC = () => {
	const {vertical} = useLay();
	const seg = (a: number, b: number, el: React.ReactNode) => (
		<Sequence from={s(a)} durationInFrames={s(b) - s(a)}>{el}</Sequence>
	);
	const ctaFrom = s(CTA_AT);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{/* accroche : la classe */}
			{seg(0, 1.75, <V src={V2} from={22.0} pos="50% 50%" />)}
			{seg(1.75, 3.15, <V src={V2} from={24.0} pos="50% 50%" />)}
			{seg(3.15, 4.75, <V src={V2} from={15.0} rate={0.875} pos="50% 50%" />)}
			{/* le centre à Radès */}
			{seg(4.75, 5.9, <V src="mozon/chinois/plaque.mp4" pos="52% 50%" zoom={1.04} drift={0.0012} />)}
			{seg(5.9, 7.0, <MapCard />)}
			{seg(7.0, 8.5, <V src={V2} from={2.0} rate={0.6} pos="72% 50%" pos45="70% 50%" zoom={1.08} />)}
			{seg(8.5, 10.2, <Photo src="mozon/allemand2027/raum_berlin.jpg" pos="52% 50%" />)}
			{seg(10.2, 11.95, <V src={V2} from={16.5} pos="50% 50%" />)}
			{/* 3 formules */}
			{seg(11.95, 12.75, <V src={V2} from={14.0} pos="50% 50%" />)}
			{seg(12.75, 13.85, <V src={V2} from={18.5} pos="50% 50%" />)}
			{seg(13.85, 15.65, <V src={V2} from={20.0} pos="45% 50%" />)}
			{seg(15.65, 17.05, <Photo src="mozon/allemand2027/raum_dortmund.jpg" pos="40% 47%" />)}
			{seg(17.05, 18.45, <V src={V2} from={29.5} pos="50% 50%" />)}
			{seg(18.45, 19.25, <V src={V2} from={31.0} pos="50% 50%" />)}
			{seg(19.25, 20.6, <V src={V2} from={25.5} rate={0.7} pos="50% 50%" />)}
			{seg(20.6, 23.25, <V src="mozon/allemand2027/prof_classe.mp4" from={3.0} pos="44% 50%" pos45="55% 50%" zoom={1.03} drift={0.0006} />)}
			{/* profs, groupes, livres */}
			{seg(23.25, 26.05, <V src="mozon/profs/ghada.mp4" from={25.6} pos="50% 35%" pos45="50% 30%" zoom={1.03} drift={0.0005} />)}
			{seg(26.05, 27.3, <Photo src="mozon/allemand2027/raum_berlin2.jpg" pos="52% 47%" />)}
			{/* test de niveau gratuit */}
			{seg(27.3, CTA_AT, <Framed src="mozon/profs/eleves.mp4" rate={1.1} />)}
			{CUTS.map((t, i) => <Cut key={i} at={t} />)}

			{/* textes */}
			<Brand />
			<YearFlip />
			<Sub at={0.25} until={3.05} t="العام الجاي نبدا الألماني ؟" />
			<Sub at={3.2} until={4.65} t="راهو العام الجاي… جا !" />
			<Chips at={4.85} until={5.85} items={[{t: 'Al Mozon Academy · رادس', icon: 'pin'}]} />
			<SessionTitle at={7.05} until={8.45} />
			<Dates at={8.55} second={10.0} until={11.9} />
			<ThreeFormulas at={12.0} until={13.8} />
			<Formula at={13.9} until={17.0} n="1" title="Cours du soir" days="Lundi → Vendredi" hours="18h → 21h" icon="moon" />
			<Formula at={17.1} until={20.55} n="2" title="Cours week-end" days="Samedi & Dimanche" hours="9h → 13h" icon="sun" />
			<Formula at={20.65} until={23.2} n="3" title="Cours accéléré" days="Lundi → Vendredi" hours="14h → 17h" icon="cal" />
			<Chips at={23.35} until={27.25} gap={1.2} items={[{t: 'Profs expérimentés', icon: 'people', latin: true}, {t: 'Petits groupes', icon: 'check', latin: true}, {t: 'Livres dès le 1er jour', icon: 'book', latin: true, bg: M.orange, color: M.white}]} />
			<Sequence from={s(27.4)} durationInFrames={ctaFrom - s(27.4)}>
				<Stamp at={0} text="Test de niveau gratuit" y={vertical ? 470 : 150} size={64} icon="check" />
			</Sequence>
			<Chips at={28.4} until={CTA_AT} y={vertical ? 1420 : 1060} items={[{t: 'Places limitées', icon: 'cal', latin: true, bg: M.orange, color: M.white}]} />

			{/* écran final WhatsApp + signature */}
			<Sequence from={ctaFrom} durationInFrames={ALLEMAND_2027_DUR - ctaFrom}>
				<CtaScene dur={ALLEMAND_2027_DUR - ctaFrom} place="رادس · Mikaels Institut × Al Mozon" />
			</Sequence>
			<Signature at={34.65} />

			<Grain />
			<Vignette a={0.28} />

			{/* son */}
			<Audio src={staticFile('mozon/allemand2027/voix.wav')} volume={1.25} />
			<Audio src={staticFile('audio/punch.wav')} volume={(f) => interpolate(f, [0, s(3.1), s(3.2), ctaFrom - 6, ctaFrom + 6, ALLEMAND_2027_DUR - 18, ALLEMAND_2027_DUR], [0.07, 0.09, 0.2, 0.17, 0.24, 0.24, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
			<Sfx at={s(2.6)} s="swipe" v={0.2} />
			<Sfx at={s(3.15)} s="impact" v={0.35} />
			<Sfx at={s(3.15)} s="pop1" v={0.2} />
			<Sfx at={s(5.9)} s="whoosh" v={0.25} />
			<Sfx at={s(6.1)} s="pop2" v={0.2} />
			<Sfx at={s(7.05)} s="hit" v={0.2} />
			<Sfx at={s(8.55)} s="pop1" v={0.18} />
			<Sfx at={s(10.0)} s="pop3" v={0.18} />
			<Sfx at={s(12.0)} s="impact" v={0.2} />
			{[13.9, 17.1, 20.65].map((t, i) => <Sfx key={i} at={s(t)} s="swipe" v={0.2} />)}
			{[23.35, 24.55, 25.75].map((t, i) => <Sfx key={`c${i}`} at={s(t)} s={(['pop1', 'pop2', 'pop3'] as const)[i]} v={0.15} />)}
			<Sfx at={s(27.4)} s="hit" v={0.22} />
			<Sfx at={s(34.65)} s="impact" v={0.3} />
		</AbsoluteFill>
	);
};

export const ALLEMAND_2027_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZ-allemand-2027-${fmt}`, fmt, dur: ALLEMAND_2027_DUR}));

export const Allemand2027Video: React.FC<{id: string}> = ({id}) => {
	const e = ALLEMAND_2027_VIDEOS.find((v) => v.id === id)!;
	return (
		<FmtProvider fmt={e.fmt}>
			<Film />
		</FmtProvider>
	);
};
