import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Cam, Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Icon, Kick, Mesh, MGrade, Sfx, Shot, Stamp, Word, useLay} from '../Mozon';
import {M} from '../themeMozon';
import {Flag, LANGS} from './Flags';

/**
 * V2 : + « Un centre homologué par l'État، و le diplôme متاعنا homologué زادة » (attestation floutée à l'écran).
 * Al Mozon Academy · vidéo « le centre et ses langues », l'espagnol en vedette (9:16 et 4:5).
 * Voix derja + français, une seule prise Gemini (Fenrir) : public/mozon/langues/voix_langues_v2.wav (38,53 s),
 * vérifiée à l'écoute. Minutage mot à mot (faster-whisper).
 * Grand drapeau espagnol au centre, les 6 autres (allemand, anglais, français, chinois, russe, turc) autour.
 */

const FPS = 30;
const LEAD = 2;
const s = (t: number) => Math.round(t * FPS) - LEAD;
const VOICE_END = s(38.53);
const HOLD = 60;
const DUR = VOICE_END + HOLD;
const FONT = `${F.latin}, 'WenQuanYi Zen Hei', sans-serif`;

const HELLO = [0.0, 0.94, 2.28, 3.32, 4.44, 5.46, 6.62]; // ¡Hola! Hallo! Hello! Bonjour! 你好! Привет! Merhaba!
const NAMES = [11.8, 13.24, 14.08, 15.08, 16.12, 17.16, 17.88]; // l'espagnol, l'allemand, l'anglais, le français, le chinois, le russe, le turc

const Still: React.FC<{src: string; dur: number; pos?: string; from?: number; to?: number}> = ({src, dur, pos = '50% 50%', from = 1.04, to = 1.14}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], [from, to], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.05) 38%, rgba(0,0,0,0.05) 58%, rgba(0,0,0,0.65) 100%)'}} />
		</AbsoluteFill>
	);
};

const Laptop: React.FC<{size: number; color: string}> = ({size, color}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<rect x={18} y={22} width={64} height={44} rx={6} fill="none" stroke={color} strokeWidth={8} />
		<path d="M8 78 H92 L84 70 H16 Z" fill={color} />
	</svg>
);

// ---------------------------------------------------------------- 1. les 7 « bonjour » : l'espagnol au centre, les autres en cercle

const Hellos: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, W, H} = useLay();
	const q = s(7.74);
	const cx = W / 2;
	const cy = vertical ? top + h * 0.5 : H * 0.53;
	const R = vertical ? 400 : 440;
	const Ry = vertical ? 520 : 375;
	const big = vertical ? 540 : 440;
	const small = vertical ? 210 : 175;
	const spin = f > q ? (f - q) * 0.006 : 0;
	const pBig = spring({frame: f, fps: FPS, config: M.spring.bouncy});
	return (
		<AbsoluteFill>
			<Cam id="lg-hello" dur={dur} whipIn={null} whipOut="x" push={0.05} roll={0}>
				<Mesh />
			</Cam>
			{/* drapeaux autour */}
			{LANGS.slice(1).map((l, i) => {
				const at = s(HELLO[i + 1]);
				if (f < at) return null;
				const p = spring({frame: f - at, fps: FPS, config: M.spring.bouncy});
				const a = -Math.PI / 2 + ((Math.PI * 2) / 6) * i + spin;
				const x = cx + Math.cos(a) * R;
				const y = cy + Math.sin(a) * Ry;
				const hot = f - at < 22;
				return (
					<div key={l.k} style={{position: 'absolute', left: x - small / 2, top: y - small / 3, width: small, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.min(1, p * 1.6), transform: `scale(${(0.4 + 0.6 * p) * (hot ? 1.12 : 1)})`}}>
						<Flag k={l.k} w={small} wave={Math.sin((f + i * 9) / 14) * 0.6} />
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: M.ink, background: M.white, borderRadius: 999, padding: '2px 16px', whiteSpace: 'nowrap', boxShadow: '0 6px 14px rgba(0,0,0,0.12)'}}>{l.hello}</div>
					</div>
				);
			})}
			{/* grand drapeau espagnol */}
			<div style={{position: 'absolute', left: cx - big / 2, top: cy - big / 3, width: big, display: 'flex', justifyContent: 'center', transform: `scale(${0.5 + 0.5 * pBig})`, opacity: Math.min(1, pBig * 1.6)}}>
				<Flag k="es" w={big} wave={Math.sin(f / 12)} />
			</div>
			<Sequence durationInFrames={q}>
				<Stamp at={0} text="¡Hola!" y={cy - (vertical ? 90 : 75)} size={vertical ? 130 : 110} />
			</Sequence>
			<Word at={q} text="تحب تتعلّم لغة جديدة؟" y={vertical ? 1470 : H - 70} size={110} color={M.ink} shadow={false} font={F.display} />
			{HELLO.map((t, i) => <Sfx key={i} at={s(t)} s={i === 0 ? 'impact' : 'pop2'} v={i === 0 ? 0.5 : 0.35} />)}
			<Sfx at={q} s="swipe" v={0.35} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2. « Al Mozon Academy à Radès » : l'école

const Ecole: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, W} = useLay();
	const lw = vertical ? W * 0.55 : W * 0.4;
	const p = spring({frame: f - 3, fps: FPS, config: M.spring.bouncy});
	return (
		<AbsoluteFill>
			<Cam id="lg-ecole" dur={dur} whipIn={null} whipOut="y" push={0.05} roll={0}>
				<Still src="mozon/italien/villa_10.2.jpg" dur={dur} pos="62% 45%" />
			</Cam>
			<Kick at={2} text="à Radès" latin y={vertical ? top + 40 : 90} size={72} />
			<div style={{position: 'absolute', left: (W - lw) / 2, top: vertical ? top + 200 : 230, width: lw, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.6), filter: 'drop-shadow(0 16px 30px rgba(0,0,0,0.5))'}}>
				<Img src={staticFile('mozon/logo_blanc.png')} style={{width: '100%'}} />
			</div>
			<Sfx at={2} s="swipe" v={0.4} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3. les 7 langues, l'espagnol en grand

const Langs: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, W, H} = useLay();
	const t0 = s(NAMES[0]);
	const big = vertical ? 520 : 440;
	const cell = vertical ? 300 : 300;
	const fw = vertical ? 200 : 180;
	const gridTop = vertical ? top + h * 0.58 : H * 0.53;
	const pBig = spring({frame: f, fps: FPS, config: M.spring.bouncy});
	return (
		<AbsoluteFill>
			<Cam id="lg-langs" dur={dur} whipIn={null} whipOut="x" push={0.04} roll={0}>
				<Mesh />
			</Cam>
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? top + 30 : 50, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${0.6 + 0.4 * pBig})`, opacity: Math.min(1, pBig * 1.6)}}>
				<Flag k="es" w={big} wave={Math.sin(f / 12)} />
				<div style={{background: M.orange, color: M.white, fontFamily: FONT, fontWeight: 900, fontSize: vertical ? 84 : 72, padding: '4px 34px 8px', borderRadius: 18, transform: 'rotate(-2deg)', boxShadow: `0 0 40px ${M.glow}`}}>Espagnol</div>
			</div>
			<div style={{position: 'absolute', left: (W - cell * 3) / 2, top: gridTop, width: cell * 3, display: 'flex', flexWrap: 'wrap', rowGap: vertical ? 30 : 14}}>
				{LANGS.slice(1).map((l, i) => {
					const at = s(NAMES[i + 1]) - t0;
					const p = f < at ? 0 : spring({frame: f - at, fps: FPS, config: M.spring.bouncy});
					return (
						<div key={l.k} style={{width: cell, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: f < at ? 0.18 : Math.min(1, 0.18 + p * 1.6), transform: `scale(${f < at ? 0.85 : 0.85 + 0.15 * p})`, filter: f < at ? 'grayscale(1)' : undefined}}>
							<Flag k={l.k} w={fw} />
							<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 44, color: M.ink}}>{l.name}</div>
						</div>
					);
				})}
			</div>
			<Sfx at={0} s="hit" v={0.45} />
			{LANGS.slice(1).map((l, i) => <Sfx key={l.k} at={s(NAMES[i + 1]) - t0} s="pop2" v={0.35} />)}
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 bis. centre homologué, diplôme homologué

const Diplome: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, W, H} = useLay();
	const t0 = s(18.8);
	const dipl = s(20.96) - t0;
	const homol = s(21.74) - t0;
	const pw = vertical ? W * 0.9 : W * 0.86;
	const p = spring({frame: f - 10, fps: FPS, config: M.spring.soft});
	const tilt = interpolate(f, [0, dur], [-3, 1]);
	return (
		<AbsoluteFill>
			<Cam id="lg-diplome" dur={dur} whipIn={null} whipOut="y" push={0.04} roll={0}>
				<Mesh />
			</Cam>
			<Word at={0} text="Centre homologué" y={vertical ? top + 60 : 90} size={104} color={M.ink} latin shadow={false} />
			<Word at={6} text="par l'État" y={vertical ? top + 180 : 200} size={104} color={M.orange} latin shadow={false} />
			<div style={{position: 'absolute', left: (W - pw) / 2, top: vertical ? top + h * 0.33 : H * 0.33, width: pw, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 80}px) rotate(${tilt}deg) scale(${0.85 + 0.15 * p})`}}>
				<Img src={staticFile('mozon/langues/attestation_floue.jpg')} style={{width: '100%', borderRadius: 14, boxShadow: '0 24px 50px rgba(0,0,0,0.3)', border: `6px solid ${M.white}`}} />
			</div>
			<Stamp at={homol} text="Diplôme homologué" y={vertical ? top + h * 0.8 : H * 0.8} size={vertical ? 74 : 66} icon="check" />
			<Sfx at={0} s="impact" v={0.4} />
			<Sfx at={10} s="swipe" v={0.35} /><Sfx at={dipl} s="pop2" v={0.3} />
			<Sfx at={homol} s="hit" v={0.5} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4. profs, groupes, pratique orale

const Profs: React.FC<{dur: number}> = ({dur}) => {
	const {vertical, top, h, H} = useLay();
	const t0 = s(23.24);
	const groupes = s(24.62) - t0;
	const orale = s(26.3) - t0;
	const half = Math.round(dur / 2);
	return (
		<AbsoluteFill>
			<Cam id="lg-profs" dur={dur} whipIn={null} whipOut="y" push={0.05} roll={0}>
				<Sequence durationInFrames={half}>
					<Shot src="mozon/visite2.mp4" trim={29.4} dark={0.6} />
				</Sequence>
				<Sequence from={half}>
					<Shot src="mozon/visite2.mp4" trim={22.0} dark={0.6} />
				</Sequence>
			</Cam>
			<Word at={0} text="Profs qualifiés" y={vertical ? top + 70 : 140} size={120} latin />
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? top + h * 0.68 : H * 0.66, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
				<Chip at={groupes} icon="people" text="Petits groupes" size={60} latin />
				<Chip at={orale} icon="mic" text="Pratique orale" size={60} latin from="left" />
			</div>
			<Sfx at={0} s="impact" v={0.4} />
			<Sfx at={groupes} s="pop2" v={0.35} />
			<Sfx at={orale} s="pop2" v={0.35} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5. horaires selon ta disponibilité, à l'école ou en ligne

const Formule: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, W, H} = useLay();
	const t0 = s(27.12);
	const dispo = s(28.22) - t0;
	const ecole = s(29.48) - t0;
	const ligne = s(30.1) - t0;
	const cardY = vertical ? top + h * 0.56 : H * 0.55;
	const card = (at: number, from: number) => {
		const p = f < at ? 0 : spring({frame: f - at, fps: FPS, config: M.spring.bouncy});
		return {opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * from}px) scale(${0.85 + 0.15 * p})`};
	};
	return (
		<AbsoluteFill>
			<Cam id="lg-formule" dur={dur} whipIn={null} whipOut="x" push={0.05} roll={0}>
				<Still src="mozon/italien/villa_10.2.jpg" dur={dur} pos="30% 50%" from={1.16} to={1.05} />
			</Cam>
			<Word at={0} text="Les horaires" y={vertical ? top + 70 : 120} size={110} latin />
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? top + 190 : 220, display: 'flex', justifyContent: 'center'}}>
				<Chip at={dispo} icon="cal" text="Selon ta disponibilité" size={58} latin />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: cardY, display: 'flex', gap: 24}}>
				<div style={{flex: 1, ...card(ecole, -200)}}>
					<div style={{background: M.white, borderRadius: 30, padding: '26px 24px', boxShadow: '0 16px 34px rgba(0,0,0,0.35)', textAlign: 'center'}}>
						<Icon k="pin" size={86} color={M.orange} />
						<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: 52, color: M.ink}}>À l'école</div>
						<div style={{fontFamily: F.latin, fontWeight: 600, fontSize: 34, color: '#5a5048'}}>à Radès</div>
					</div>
				</div>
				<div style={{flex: 1, ...card(ligne, 200)}}>
					<div style={{background: M.orange, borderRadius: 30, padding: '26px 24px', boxShadow: '0 16px 34px rgba(0,0,0,0.35)', textAlign: 'center'}}>
						<Laptop size={86} color={M.white} />
						<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: 52, color: M.white}}>En ligne</div>
						<div style={{fontFamily: F.latin, fontWeight: 600, fontSize: 34, color: M.white}}>depuis chez toi</div>
					</div>
				</div>
			</div>
			<Sfx at={0} s="impact" v={0.35} />
			<Sfx at={dispo} s="pop2" v={0.35} />
			<Sfx at={ecole} s="hit" v={0.4} />
			<Sfx at={ligne} s="hit" v={0.4} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6. test gratuit

const Test: React.FC<{dur: number}> = ({dur}) => {
	const {vertical, top, h, H} = useLay();
	const grat = s(32.1) - s(31.5);
	return (
		<AbsoluteFill>
			<Cam id="lg-test" dur={dur} whipIn={null} whipOut="y" push={0.05} roll={0}>
				<Mesh />
			</Cam>
			<Word at={0} text="Test de niveau" y={vertical ? top + h * 0.38 : H * 0.36} size={120} color={M.ink} latin shadow={false} />
			<Stamp at={grat} text="GRATUIT" y={vertical ? top + h * 0.52 : H * 0.52} size={110} icon="check" />
			<Sfx at={0} s="impact" v={0.4} />
			<Sfx at={grat} s="coin" v={0.45} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- film

const SCENES: {from: number; C: React.FC<{dur: number}>}[] = [
	{from: 0, C: Hellos},
	{from: s(9.42), C: Ecole},
	{from: s(11.8), C: Langs},
	{from: s(18.8), C: Diplome},
	{from: s(23.24), C: Profs},
	{from: s(27.12), C: Formule},
	{from: s(31.5), C: Test},
];
const CTA_AT = s(33.1);

const Film: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		{SCENES.map((sc, i) => {
			const to = i + 1 < SCENES.length ? SCENES[i + 1].from : CTA_AT;
			return (
				<Sequence key={i} from={sc.from} durationInFrames={to - sc.from}>
					<sc.C dur={to - sc.from} />
				</Sequence>
			);
		})}
		<Sequence from={CTA_AT} durationInFrames={DUR - CTA_AT}>
			<CtaScene dur={DUR - CTA_AT} place="Cours de langues · رادس" />
		</Sequence>
		<MGrade />
		<Grain />
		<Vignette a={0.25} />
		<Audio src={staticFile('mozon/langues/voix_langues_v2.wav')} volume={1.4} />
		<Audio
			src={staticFile('audio/v9/music9.wav')}
			loop
			volume={(fr) => {
				const up = interpolate(fr, [VOICE_END, VOICE_END + 10], [0.14, 0.45], {easing: M.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				const out = interpolate(fr, [DUR - 20, DUR - 1], [1, 0], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				return up * out;
			}}
		/>
	</AbsoluteFill>
);

export const LANGUES2_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZLG2-langues-${fmt}`, fmt, dur: DUR}));
export const Langues2Video: React.FC<{id: string}> = ({id}) => (
	<FmtProvider fmt={LANGUES2_VIDEOS.find((v) => v.id === id)!.fmt}>
		<Film />
	</FmtProvider>
);
