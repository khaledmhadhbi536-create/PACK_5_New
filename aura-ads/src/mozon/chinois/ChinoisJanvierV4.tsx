import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F, FPS} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Mesh, Sfx, Stamp, useLay} from '../Mozon';
import {Flag, FlagK} from '../langues/Flags';
import {M} from '../themeMozon';

/**
 * Al Mozon × Mikaels · « Session de janvier · Chinois » · V4.
 * V4 : son du micro, séquence par séquence (calé par corrélation sur le son caméra). Fait : accroche = 2e prise du micro (29,275 s du fichier micro ↔ 4,3 s de MVI_9256) ; séquence 3 « De zéro… HSK » = micro 18.mp3 à 160,655 s ↔ 1,4 s de MVI_9303.
 * V3 (demande client) : la séquence de classe à 11 s = début de MVI_9297 (0 → 11,4 s, son d'origine) : la prof fait cours, finit sur son rire.
 * V2 (demande client) : classe = son d'origine sans écho ; 11,5 s d'ambiance de la salle avec les élèves (MVI_9297 23,5 → 35,0),
 * puis 3,6 s où elle fait compter les élèves (4,6 → 8,2), coupé quand elle commence à rire ; porte : on commence quand elle parle
 * (MVI_9306 4,85 → 11,0) ; musique de fond chinoise composée par programme (scripts/musique_chinoise.py, libre de droits).
 * 4 plans de la prof, une seule piste voix (voix_chinois.wav, morceaux posés à l'échantillon près) :
 *  A hook   (MVI_9256, 4,3 → 14,95)  : 大家好… je suis votre prof de chinois + « une langue qui change ton avenir ? »
 *  B classe (MVI_9297, 6,2 → 12,6)   : elle compte au tableau, rire avec écho
 *  C pitch  (MVI_9303, 1,4 → 12,8)   : de zéro, lecture / écriture / prononciation, préparation HSK
 *           + plan d'appoint MVI_9298 (elle écrit 很好) pendant « lecture, écriture, prononciation »
 *  X extérieur (V3) : façade MVI_9232 puis plaque MVI_9229, musique seule
 *  D porte  (MVI_9306, 3,3 → 11,0)   : 欢迎加入 Al Mozon，让我们一起学习 + la caméra recule sur la porte
 * Puis écran final WhatsApp. Aucun nom de prof dans les textes.
 */

const s = (sec: number) => Math.round(sec * FPS);
const CJK = '"WenQuanYi Zen Hei", "Noto Sans CJK SC", sans-serif';

const A = 0;
const B = 10.65;
const C = B + 11.4; // V3 : un seul plan de classe
const X = C + 11.4; // V3 : extérieur du centre (façade MVI_9232 3,4 → 4,6 puis plaque MVI_9229 0 → 3,8), musique seule
const D = X + 5.0;
const VOICE_END = D + 6.15;
const LANG = 4.2; // V3 : carte « 6 langues » (chinois au centre)
const CTA = 3.6;
export const CHINOIS_JANV_V4_DUR = s(VOICE_END + LANG + CTA);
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

// ------------------------------------------------ V3 : carte « 6 langues » (chinois au centre, les autres autour)
const AROUND: {k: FlagK; n: string}[] = [
	{k: 'de', n: 'Allemand'},
	{k: 'gb', n: 'Anglais'},
	{k: 'fr', n: 'Français'},
	{k: 'it', n: 'Italien'},
	{k: 'ru', n: 'Russe'},
];
const LangCard: React.FC = () => {
	const f = useCurrentFrame();
	const {W, H, vertical} = useLay();
	const D_ = s(LANG);
	const inP = spring({frame: f, fps: FPS, config: M.spring.snappy});
	const out = interpolate(f, [D_ - 7, D_], [0, 1], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cx = W / 2;
	const cy = vertical ? H * 0.53 : H * 0.55;
	const RX = 375;
	const RY = vertical ? 470 : 360;
	const fw = vertical ? 190 : 150;
	const cw = vertical ? 400 : 330;
	const cp = spring({frame: f - 3, fps: FPS, config: M.spring.bouncy});
	const tp = spring({frame: f - 1, fps: FPS, config: M.spring.soft});
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `scale(${(0.94 + 0.06 * inP) * (1 + out * 0.05)})`, clipPath: `circle(${Math.min(1, inP * 1.1) * 150}% at 50% 50%)`}}>
			<Mesh />
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? 300 : 30, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: Math.min(1, tp * 1.5), transform: `translateY(${(1 - tp) * -40}px)`}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
					<Img src={staticFile('mozon/logo.png')} style={{height: vertical ? 96 : 80}} />
					<span style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 64 : 54, color: M.ink}}>
						<span style={{color: M.orange}}>6</span> langues
					</span>
				</div>
				<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: vertical ? 38 : 32, color: M.ink, opacity: 0.8}}>Session de janvier · <span dir="rtl" style={{fontFamily: F.body}}>رادس</span></div>
			</div>
			{/* le chinois au centre */}
			<div style={{position: 'absolute', left: cx - cw / 2, top: cy - cw * 0.42, width: cw, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: Math.min(1, cp * 1.6), transform: `scale(${(0.5 + 0.5 * cp) * (1 + Math.sin(f / 10) * 0.018)})`}}>
				<div style={{borderRadius: 20, overflow: 'hidden', lineHeight: 0, border: `8px solid ${M.white}`, boxShadow: `0 18px 44px rgba(0,0,0,0.3), 0 0 60px ${M.glow}`}}>
					<Flag k="cn" w={cw} wave={Math.sin(f / 12) * 0.6} />
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 14, background: M.orange, color: M.white, borderRadius: 999, padding: '6px 28px', boxShadow: '0 10px 24px rgba(0,0,0,0.2)'}}>
					<span style={{fontFamily: CJK, fontWeight: 700, fontSize: vertical ? 56 : 46}}>中文</span>
					<span style={{fontFamily: F.latin, fontWeight: 900, fontSize: vertical ? 50 : 42}}>Chinois</span>
				</div>
			</div>
			{/* les autres langues autour */}
			{AROUND.map((l, i) => {
				const ang = -Math.PI / 2 + (i * 2 * Math.PI) / AROUND.length + f * 0.004;
				const q = spring({frame: f - 8 - i * 3, fps: FPS, config: M.spring.bouncy});
				const x = cx + Math.cos(ang) * RX * (0.35 + 0.65 * q);
				const y = cy + Math.sin(ang) * RY * (0.35 + 0.65 * q);
				return (
					<div key={l.k} style={{position: 'absolute', left: x - fw / 2, top: y - fw / 3 - 18, width: fw, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, q * 1.6), transform: `scale(${0.4 + 0.6 * q}) rotate(${(1 - q) * -12}deg)`}}>
						<div style={{borderRadius: 12, overflow: 'hidden', boxShadow: '0 10px 24px rgba(0,0,0,0.22)', border: `5px solid ${M.white}`, lineHeight: 0}}>
							<Flag k={l.k} w={fw} wave={Math.sin((f + i * 9) / 12) * 0.5} />
						</div>
						<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: vertical ? 36 : 30, color: M.ink, background: M.white, borderRadius: 999, padding: '3px 16px', boxShadow: '0 6px 14px rgba(0,0,0,0.12)'}}>{l.n}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// ------------------------------------------------ la vidéo
const Film: React.FC = () => {
	const {vertical} = useLay();
	const langFrom = s(VOICE_END);
	const ctaFrom = s(VOICE_END + LANG);
	const seg = (a: number, b: number, el: React.ReactNode) => (
		<Sequence from={s(a)} durationInFrames={s(b) - s(a)}>{el}</Sequence>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seg(A, B, <Plate src="hook" pos="50% 40%" pos45="50% 30%" />)}
			{seg(B, C, <Plate src="classe_debut" pos="40% 50%" pos45="42% 50%" zoom={1.03} />)}
			{seg(C, X, <Plate src="pitch" pos="50% 50%" pos45="50% 45%" zoom={1.02} />)}
			{seg(EC_A, EC_B, <Plate src="ecrit" pos="24% 50%" pos45="35% 50%" zoom={1.03} drift={0.0006} />)}
			{/* façade : uniquement la fin du panoramique, cadrée sur le portail et l'enseigne Al Mozon (pas le commerce voisin) */}
			{seg(X, X + 1.2, <Plate src="rue" trim={1.4} pos="3% 50%" pos45="0% 50%" zoom={1.04} drift={0.0012} />)}
			{seg(X + 1.2, D, <Plate src="plaque" pos="52% 50%" pos45="52% 50%" zoom={1.04} drift={0.0012} />)}
			{seg(D, VOICE_END, <Plate src="porte2" pos="50% 50%" pos45="50% 50%" zoom={1.0} drift={0.0004} />)}
			{[B, C, EC_A, EC_B, X, X + 1.2, D].map((t, i) => <Cut key={i} at={t} />)}

			{/* textes */}
			<Brand />
			<Title until={3.9} />
			<Sub at={0.85} until={3.95} zh="大家好！我是中文老师" fr="Bonjour ! Je suis votre prof de chinois" />
			<Sub at={4.4} until={10.45} fr="عمرك فكّرت تتعلّم لغة تبدّلك مستقبلك ؟" ar />
			<Numbers at={B + 1.6} until={B + 7.0} />
			<Chips at={B + 7.3} until={C - 0.15} items={[{t: 'Petits groupes', icon: 'people', latin: true}, {t: "Beaucoup d'oral", icon: 'trad', latin: true}]} />
			<Chips at={C + (5.0 - 1.4)} until={EC_A - 0.05} items={[{t: 'De zéro', icon: 'check', latin: true, bg: M.orange, color: M.white}]} />
			<Chips at={EC_A + 0.1} until={EC_B - 0.05} items={[{t: 'Lecture', icon: 'book', latin: true}, {t: 'Écriture', icon: 'doc', latin: true}, {t: 'Prononciation', icon: 'trad', latin: true}]} />
			<Sequence from={s(C + (10.8 - 1.4))} durationInFrames={s(X) - s(C + (10.8 - 1.4))}>
				<Stamp at={0} text="Préparation HSK" y={vertical ? 1040 : 980} size={66} icon="check" />
			</Sequence>
			<Sub at={D + 0.05} until={D + 1.85} zh="欢迎加入 Al Mozon！" fr="Bienvenue chez Al Mozon !" />
			<Sub at={D + 1.9} until={D + 3.7} zh="让我们一起学习" fr="Apprenons ensemble !" />
			<Sequence from={s(D + 3.75)} durationInFrames={s(VOICE_END) - s(D + 3.75)}>
				<Stamp at={0} text="Inscriptions ouvertes" y={vertical ? 900 : 760} size={62} icon="cal" />
			</Sequence>
			<Chips at={D + 4.0} until={VOICE_END} y={vertical ? 1050 : 920} items={[{t: 'Présentiel à Radès ou en ligne', icon: 'pin', latin: true}, {t: 'Test de niveau gratuit', icon: 'check', latin: true, bg: M.orange, color: M.white}]} />

			<Chips at={X + 1.35} until={D - 0.05} items={[{t: 'Al Mozon Academy · رادس', icon: 'pin'}]} />

			{/* V3 : carte 6 langues, puis écran final */}
			<Sequence from={langFrom} durationInFrames={ctaFrom - langFrom}>
				<LangCard />
			</Sequence>
			<Sequence from={ctaFrom} durationInFrames={CHINOIS_JANV_V4_DUR - ctaFrom}>
				<CtaScene dur={CHINOIS_JANV_V4_DUR - ctaFrom} place="رادس · Mikaels Institut × Al Mozon" />
			</Sequence>

			<Grain />
			<Vignette a={0.3} />

			{/* son */}
			<Audio src={staticFile('mozon/chinois/voix_chinois_v4.wav')} />
			<Audio src={staticFile('mozon/chinois/musique_chinoise_v3.wav')} volume={(f) => interpolate(f, [0, s(X) - 6, s(X) + 6, s(D) - 6, s(D) + 4, langFrom - 6, langFrom + 4], [0.13, 0.13, 0.36, 0.36, 0.13, 0.13, 0.42], {easing: M.ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
			<Sfx at={s(0.1)} s="impact" v={0.25} />
			{[B, C, X, D].map((t, i) => <Sfx key={i} at={s(t)} s="swipe" v={0.14} />)}
			<Sfx at={langFrom} s="whoosh" v={0.3} />
			<Sfx at={langFrom + 3} s="impact" v={0.22} />
			{AROUND.map((_, i) => <Sfx key={`l${i}`} at={langFrom + 8 + i * 3} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.12} />)}
			{[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={s(B + 1.6) + i * 4} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.1} />)}
			{[B + 7.3, C + 3.6, EC_A + 0.1, X + 1.35, D + 4.0].map((t, i) => <Sfx key={i} at={s(t)} s={(['pop1', 'pop2', 'pop3'] as const)[i % 3]} v={0.16} />)}
			<Sfx at={s(C + 9.4)} s="hit" v={0.18} />
			<Sfx at={s(D + 3.75)} s="hit" v={0.18} />
		</AbsoluteFill>
	);
};

export const CHINOIS_JANV_V4_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZ-chinois-janvier-v4-${fmt}`, fmt, dur: CHINOIS_JANV_V4_DUR}));

export const ChinoisJanvierV4Video: React.FC<{id: string}> = ({id}) => {
	const e = CHINOIS_JANV_V4_VIDEOS.find((v) => v.id === id)!;
	return (
		<FmtProvider fmt={e.fmt}>
			<Film />
		</FmtProvider>
	);
};
