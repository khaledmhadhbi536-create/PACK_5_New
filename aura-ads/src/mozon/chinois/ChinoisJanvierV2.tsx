import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F, FPS} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Sfx, Stamp, useLay} from '../Mozon';
import {M} from '../themeMozon';

/**
 * Al Mozon × Mikaels · « Session de janvier · Chinois » · V2.
 * V2 (demande client) : classe = son d'origine sans écho ; 11,5 s d'ambiance de la salle avec les élèves (MVI_9297 23,5 → 35,0),
 * puis 3,6 s où elle fait compter les élèves (4,6 → 8,2), coupé quand elle commence à rire ; porte : on commence quand elle parle
 * (MVI_9306 4,85 → 11,0) ; musique de fond chinoise composée par programme (scripts/musique_chinoise.py, libre de droits).
 * 4 plans de la prof, une seule piste voix (voix_chinois.wav, morceaux posés à l'échantillon près) :
 *  A hook   (MVI_9256, 4,3 → 14,95)  : 大家好… je suis votre prof de chinois + « une langue qui change ton avenir ? »
 *  B classe (MVI_9297, 6,2 → 12,6)   : elle compte au tableau, rire avec écho
 *  C pitch  (MVI_9303, 1,4 → 12,8)   : de zéro, lecture / écriture / prononciation, préparation HSK
 *           + plan d'appoint MVI_9298 (elle écrit 很好) pendant « lecture, écriture, prononciation »
 *  D porte  (MVI_9306, 3,3 → 11,0)   : 欢迎加入 Al Mozon，让我们一起学习 + la caméra recule sur la porte
 * Puis écran final WhatsApp. Aucun nom de prof dans les textes.
 */

const s = (sec: number) => Math.round(sec * FPS);
const CJK = '"WenQuanYi Zen Hei", "Noto Sans CJK SC", sans-serif';

const A = 0;
const B = 10.65;
const B2 = B + 11.5; // elle fait compter les élèves
const C = B2 + 3.6;
const D = C + 11.4;
const VOICE_END = D + 6.15;
const CTA = 3.6;
export const CHINOIS_JANV_V2_DUR = s(VOICE_END + CTA);
const EC_A = C + (7.3 - 1.4); // plan « elle écrit » pendant lecture / écriture / prononciation
const EC_B = C + (10.2 - 1.4);

const IN = 8;
const OUT = 6;
const easeO = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeI = (x: number) => interpolate(x, [0, 1], [0, 1], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ------------------------------------------------ plans vidéo
const Plate: React.FC<{src: string; pos: string; pos45?: string; zoom?: number; drift?: number; trim?: number}> = ({src, pos, pos45, zoom = 1.03, drift = 0.00022, trim = 0}) => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo src={staticFile(`mozon/chinois/${src}.mp4`)} muted trimBefore={s(trim)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: vertical ? pos : pos45 ?? pos, transform: `scale(${zoom + f * drift})`, transformOrigin: '50% 40%'}} />
		</AbsoluteFill>
	);
};

/** Raccord : petit zoom + flash blanc très court à chaque changement de plan. */
const Cut: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame();
	const a = s(at);
	if (f < a || f > a + 5) return null;
	return <AbsoluteFill style={{background: M.white, opacity: 0.4 * (1 - (f - a) / 5), pointerEvents: 'none'}} />;
};

// ------------------------------------------------ textes
const Brand: React.FC = () => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const p = spring({frame: f - 3, fps: FPS, config: M.spring.soft});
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

/** Grand titre « SESSION JANVIER · 中文 » qui ouvre la vidéo (lettres décalées). */
const Title: React.FC<{until: number}> = ({until}) => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const B_ = s(until);
	if (f > B_) return null;
	const out = easeI((f - (B_ - OUT)) / OUT);
	const p = spring({frame: f - 2, fps: FPS, config: M.spring.bouncy});
	const q = spring({frame: f - 9, fps: FPS, config: M.spring.snappy});
	const breathe = 1 + Math.sin(f / 14) * 0.012;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 390 : 130, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: 1 - out, transform: `translateY(${-out * 40}px) scale(${breathe})`}}>
			<div dir="ltr" style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 96 : 84, color: M.white, letterSpacing: 3, textShadow: '0 8px 30px rgba(0,0,0,0.6)', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 70}px) scale(${0.8 + 0.2 * p})`}}>
				SESSION <span style={{color: M.orange}}>JANVIER</span>
			</div>
			<div dir="ltr" style={{display: 'flex', alignItems: 'center', gap: 20, background: M.orange, color: M.white, borderRadius: 999, padding: '10px 36px', border: `5px solid ${M.white}`, boxShadow: '0 14px 34px rgba(0,0,0,0.4)', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * 50}px) scale(${0.85 + 0.15 * q})`}}>
				<span style={{fontFamily: CJK, fontWeight: 700, fontSize: vertical ? 74 : 62}}>中文</span>
				<span style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 60 : 52}}>Cours de chinois</span>
			</div>
		</div>
	);
};

/** Sous-titre bilingue : chinois (gros) + traduction française. */
const Sub: React.FC<{at: number; until: number; zh?: string; fr: string; ar?: boolean}> = ({at, until, zh, fr, ar}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const p = spring({frame: f - a, fps: FPS, config: M.spring.snappy});
	const out = easeI((f - (b - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: vertical ? 1080 : H - 330, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6) * (1 - out), transform: `translateY(${(1 - p) * 40 + out * 20}px) scale(${0.9 + 0.1 * p})`}}>
			<div style={{background: 'rgba(23,19,15,0.78)', borderRadius: 30, padding: '16px 34px 18px', borderBottom: `6px solid ${M.orange}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, boxShadow: '0 16px 36px rgba(0,0,0,0.4)'}}>
				{zh ? <div style={{fontFamily: CJK, fontWeight: 700, fontSize: 66, color: M.white, lineHeight: 1.2}}>{zh}</div> : null}
				<div dir={ar ? 'rtl' : 'ltr'} style={{fontFamily: ar ? F.body : F.latin, fontWeight: ar ? 900 : 700, fontSize: ar ? 54 : 40, color: zh ? M.orange : M.white, lineHeight: 1.3, textAlign: 'center'}}>{fr}</div>
			</div>
		</div>
	);
};

type ChipT = {t: string; icon?: Parameters<typeof Chip>[0]['icon']; latin?: boolean; bg?: string; color?: string};
const Chips: React.FC<{at: number; until: number; items: ChipT[]; y?: number}> = ({at, until, items, y}) => {
	const f = useCurrentFrame();
	const {vertical, H} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const out = easeI((f - (b - OUT)) / OUT);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y ?? (vertical ? 1000 : H - 400), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: 1 - out, transform: `translateY(${out * 40}px)`}}>
			{items.map((it, i) => (
				<Chip key={i} at={a + i * 6} icon={it.icon} text={it.t} size={50} latin={it.latin} bg={it.bg} color={it.color} from={i % 2 ? 'left' : 'right'} />
			))}
		</div>
	);
};

/** 一 二 三 四 五 : les chiffres chinois sautent l'un après l'autre pendant le plan de classe. */
const Numbers: React.FC<{at: number; until: number}> = ({at, until}) => {
	const f = useCurrentFrame();
	const {vertical} = useLay();
	const a = s(at);
	const b = s(until);
	if (f < a || f > b) return null;
	const out = easeI((f - (b - OUT)) / OUT);
	const N = ['一', '二', '三', '四', '五'];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 420 : 120, display: 'flex', justifyContent: 'center', gap: 16, opacity: 1 - out}}>
			{N.map((n, i) => {
				const p = spring({frame: f - a - i * 4, fps: FPS, config: M.spring.bouncy});
				return (
					<div key={n} style={{width: 132, height: 132, borderRadius: 30, background: i % 2 ? M.white : M.orange, color: i % 2 ? M.ink : M.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: CJK, fontWeight: 700, fontSize: 80, boxShadow: '0 14px 30px rgba(0,0,0,0.35)', opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 70 + Math.sin((f - a) / 8 + i) * 4}px) scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * (i % 2 ? 14 : -14)}deg)`}}>{n}</div>
				);
			})}
		</div>
	);
};

// ------------------------------------------------ la vidéo
const Film: React.FC = () => {
	const {vertical} = useLay();
	const ctaFrom = s(VOICE_END);
	const seg = (a: number, b: number, el: React.ReactNode) => (
		<Sequence from={s(a)} durationInFrames={s(b) - s(a)}>{el}</Sequence>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seg(A, B, <Plate src="hook" pos="50% 40%" pos45="50% 30%" />)}
			{/* ambiance : la prof (0 → 6 s), puis la caméra passe sur l'élève à gauche (6 s → fin) */}
			{seg(B, B + 6.0, <Plate src="ambiance" pos="45% 50%" pos45="45% 50%" zoom={1.03} />)}
			{seg(B + 6.0, B2, <Plate src="ambiance" trim={6.0} pos="12% 50%" pos45="20% 50%" zoom={1.03} />)}
			{seg(B2, C, <Plate src="compte" pos="36% 50%" pos45="40% 50%" zoom={1.05} />)}
			{seg(C, D, <Plate src="pitch" pos="50% 50%" pos45="50% 45%" zoom={1.02} />)}
			{seg(EC_A, EC_B, <Plate src="ecrit" pos="24% 50%" pos45="35% 50%" zoom={1.03} drift={0.0006} />)}
			{seg(D, VOICE_END, <Plate src="porte2" pos="50% 50%" pos45="50% 50%" zoom={1.0} drift={0.0004} />)}
			{[B, B2, C, EC_A, EC_B, D].map((t, i) => <Cut key={i} at={t} />)}

			{/* textes */}
			<Brand />
			<Title until={3.9} />
			<Sub at={0.85} until={3.95} zh="大家好！我是中文老师" fr="Bonjour ! Je suis votre prof de chinois" />
			<Sub at={4.4} until={10.45} fr="عمرك فكّرت تتعلّم لغة تبدّلك مستقبلك ؟" ar />
			<Numbers at={B2 + 0.05} until={C - 0.1} />
			<Chips at={B + 0.6} until={B2 - 0.15} y={vertical ? 560 : 120} items={[{t: 'Petits groupes', icon: 'people', latin: true}, {t: "Beaucoup d'oral", icon: 'trad', latin: true}]} />
			<Chips at={C + (5.0 - 1.4)} until={EC_A - 0.05} items={[{t: 'De zéro', icon: 'check', latin: true, bg: M.orange, color: M.white}]} />
			<Chips at={EC_A + 0.1} until={EC_B - 0.05} items={[{t: 'Lecture', icon: 'book', latin: true}, {t: 'Écriture', icon: 'doc', latin: true}, {t: 'Prononciation', icon: 'trad', latin: true}]} />
			<Sequence from={s(C + (10.8 - 1.4))} durationInFrames={s(D) - s(C + (10.8 - 1.4))}>
				<Stamp at={0} text="Préparation HSK" y={vertical ? 1040 : 980} size={66} icon="check" />
			</Sequence>
			<Sub at={D + 0.05} until={D + 1.85} zh="欢迎加入 Al Mozon！" fr="Bienvenue chez Al Mozon !" />
			<Sub at={D + 1.9} until={D + 3.7} zh="让我们一起学习" fr="Apprenons ensemble !" />
			<Sequence from={s(D + 3.75)} durationInFrames={s(VOICE_END) - s(D + 3.75)}>
				<Stamp at={0} text="Inscriptions ouvertes" y={vertical ? 900 : 760} size={62} icon="cal" />
			</Sequence>
			<Chips at={D + 4.0} until={VOICE_END} y={vertical ? 1050 : 920} items={[{t: 'Présentiel à Radès ou en ligne', icon: 'pin', latin: true}, {t: 'Test de niveau gratuit', icon: 'check', latin: true, bg: M.orange, color: M.white}]} />

			{/* écran final */}
			<Sequence from={ctaFrom} durationInFrames={CHINOIS_JANV_V2_DUR - ctaFrom}>
				<CtaScene dur={CHINOIS_JANV_V2_DUR - ctaFrom} place="رادس · Mikaels Institut × Al Mozon" />
			</Sequence>

			<Grain />
			<Vignette a={0.3} />

			{/* son */}
			<Audio src={staticFile('mozon/chinois/voix_chinois_v2.wav')} />
			<Audio src={staticFile('mozon/chinois/musique_chinoise.wav')} volume={(f) => interpolate(f, [0, ctaFrom - 6, ctaFrom + 4], [0.13, 0.13, 0.42], {easing: M.ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
			<Sfx at={s(0.1)} s="impact" v={0.25} />
			{[B, C, D].map((t, i) => <Sfx key={i} at={s(t)} s="swipe" v={0.14} />)}
			{[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={s(B2 + 0.05) + i * 4} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.1} />)}
			{[B + 0.6, C + 3.6, EC_A + 0.1, D + 4.0].map((t, i) => <Sfx key={i} at={s(t)} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.16} />)}
			<Sfx at={s(C + 9.4)} s="hit" v={0.18} />
			<Sfx at={s(D + 3.75)} s="hit" v={0.18} />
		</AbsoluteFill>
	);
};

export const CHINOIS_JANV_V2_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZ-chinois-janvier-v2-${fmt}`, fmt, dur: CHINOIS_JANV_V2_DUR}));

export const ChinoisJanvierV2Video: React.FC<{id: string}> = ({id}) => {
	const e = CHINOIS_JANV_V2_VIDEOS.find((v) => v.id === id)!;
	return (
		<FmtProvider fmt={e.fmt}>
			<Film />
		</FmtProvider>
	);
};
