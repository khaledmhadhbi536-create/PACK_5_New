import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {F} from '../../theme/brand';
import {FmtProvider} from '../../v4/kit';
import {Cam, Grain, Vignette} from '../../v10/kin10';
import {Chip, CtaScene, Icon, Kick, Mesh, MGrade, Sfx, Shot, Stamp, Word, useLay} from '../Mozon';
import {M} from '../themeMozon';

/**
 * V2 : commence par « ¡Hola! », « l'école » au lieu de « la villa », images Espagne fournies (illustration recadrée sans vin ni sangria, flamenco).
 * Al Mozon Academy · vidéo « cours d'espagnol » (9:16 et 4:5).
 * Voix derja + français, une seule prise Gemini (Fenrir) : public/mozon/espagnol/voix_es_v2.wav (22,19 s).
 * Minutage pris mot à mot sur la prise (faster-whisper). Images : villa (vidéo Drive « Villa italien »)
 * et classes (visite2, plans sans drapeau ni livre d'allemand).
 * Pas de durée, pas de DELE, pas de remise : non confirmés pour l'espagnol.
 */

const FPS = 30;
const LEAD = 2;
const s = (t: number) => Math.round(t * FPS) - LEAD;
const VOICE_END = s(22.19);
const HOLD = 60;
const ES_DUR = VOICE_END + HOLD;

const ES = {red: '#C60B1E', yellow: '#FFC400'};

const FlagES: React.FC<{w: number; at?: number}> = ({w, at = 0}) => {
	const f = useCurrentFrame();
	const p = at === 0 ? 1 : spring({frame: f - at, fps: FPS, config: M.spring.snappy});
	return (
		<div style={{width: w, height: w * 0.18, display: 'flex', flexDirection: 'column', borderRadius: 8, overflow: 'hidden', boxShadow: '0 8px 20px rgba(0,0,0,0.25)', transform: `scaleX(${p})`}}>
			<div style={{flex: 1, background: ES.red}} />
			<div style={{flex: 2, background: ES.yellow}} />
			<div style={{flex: 1, background: ES.red}} />
		</div>
	);
};

/** Photo fixe de la villa, avec une lente poussée (Ken Burns). */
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

// ---------------------------------------------------------------- scènes (temps relatifs au début de chaque scène)

/** Image fixe plein cadre (avec zoom et point d'ancrage pour recadrer). */
const Pic: React.FC<{src: string; dur: number; z0: number; z1: number; origin: string; dark?: number}> = ({src, dur, z0, z1, origin, dark = 0}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], [z0, z1], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin}} />
			{dark ? <AbsoluteFill style={{background: `rgba(0,0,0,${dark})`}} /> : null}
		</AbsoluteFill>
	);
};

const Hook: React.FC<{dur: number}> = ({dur}) => {
	const {vertical, top, h, H} = useLay();
	const q = s(0.76);
	const cy = vertical ? top + h * 0.5 : H * 0.5;
	return (
		<AbsoluteFill>
			<Cam id="es-hook" dur={dur} whipIn={null} whipOut="x" push={0.06} roll={0}>
				<Sequence durationInFrames={q}>
					<Pic src="mozon/espagnol/espagne_flamenco.jpg" dur={q} z0={1.05} z1={1.12} origin="50% 50%" dark={0.15} />
				</Sequence>
				<Sequence from={q}>
					{/* illustration recadrée sur la carte : le vin et la sangria (en bas) restent hors cadre */}
					<Pic src="mozon/espagnol/espagne_illustration.jpg" dur={dur - q} z0={1.45} z1={1.55} origin="50% 25%" />
				</Sequence>
			</Cam>
			<Sequence durationInFrames={q + 2}>
				<Stamp at={0} text="¡Hola!" y={cy - 60} size={vertical ? 190 : 165} />
			</Sequence>
			<Word at={q} text="تحب تحكي" y={vertical ? top + h * 0.66 : H * 0.62} size={150} color={M.white} font={F.display} />
			<Word at={q + 6} text="الإسباني؟" y={vertical ? top + h * 0.8 : H * 0.78} size={170} color="#FFD23F" font={F.display} />
			<Sfx at={0} s="impact" v={0.5} />
			<Sfx at={q} s="swipe" v={0.4} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

const Centre: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, W, H} = useLay();
	const t0 = s(2.36);
	const cours = s(4.34) - t0;
	const zero = s(5.0) - t0;
	const lw = vertical ? W * 0.5 : W * 0.38;
	const p = spring({frame: f - 4, fps: FPS, config: M.spring.bouncy});
	return (
		<AbsoluteFill>
			<Cam id="es-centre" dur={dur} whipIn={null} whipOut="y" push={0.05} roll={0}>
				<Still src="mozon/italien/villa_10.2.jpg" dur={dur} pos="62% 45%" />
			</Cam>
			<Kick at={2} text="à Radès" latin y={vertical ? top + 40 : 90} size={70} />
			<div style={{position: 'absolute', left: (W - lw) / 2, top: vertical ? top + 170 : 220, width: lw, transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.6), filter: 'drop-shadow(0 16px 30px rgba(0,0,0,0.5))'}}>
				<Img src={staticFile('mozon/logo_blanc.png')} style={{width: '100%'}} />
			</div>
			<Word at={cours} text="Cours d'espagnol" y={vertical ? top + h * 0.72 : H * 0.72} size={110} latin />
			<Word at={zero} text="من الصفر" y={vertical ? top + h * 0.86 : H * 0.86} size={110} color={M.orange} font={F.display} />
			<Sfx at={2} s="swipe" v={0.4} />
			<Sfx at={cours} s="pop2" v={0.35} />
			<Sfx at={zero} s="pop3" v={0.35} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

const Profs: React.FC<{dur: number}> = ({dur}) => {
	const {vertical, top, h, H} = useLay();
	const t0 = s(5.6);
	const groupes = s(7.28) - t0;
	const orale = s(8.5) - t0;
	const half = Math.round(dur / 2);
	return (
		<AbsoluteFill>
			<Cam id="es-profs" dur={dur} whipIn={null} whipOut="x" push={0.05} roll={0}>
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

const Pourquoi: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, H} = useLay();
	const t0 = s(9.1);
	const items: {at: number; icon: 'book' | 'doc' | 'compass'; text: string}[] = [
		{at: s(9.5) - t0, icon: 'book', text: 'Le bac'},
		{at: s(10.2) - t0, icon: 'doc', text: 'Le travail'},
		{at: s(11.1) - t0, icon: 'compass', text: 'Les voyages'},
	];
	const y0 = vertical ? top + h * 0.3 : H * 0.28;
	const gap = vertical ? 200 : 170;
	return (
		<AbsoluteFill>
			<Cam id="es-pourquoi" dur={dur} whipIn={null} whipOut="y" push={0.05} roll={0}>
				<Mesh />
			</Cam>
			<Word at={0} text="L'espagnol pour…" y={vertical ? top + 70 : 130} size={100} color={M.ink} latin shadow={false} />
			{items.map((it, i) => {
				if (f < it.at) return null;
				const p = spring({frame: f - it.at, fps: FPS, config: M.spring.bouncy});
				return (
					<div key={it.text} style={{position: 'absolute', left: 0, right: 0, top: y0 + i * gap, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * (i % 2 ? -160 : 160)}px) scale(${0.8 + 0.2 * p})`}}>
						<div style={{display: 'flex', alignItems: 'center', gap: 28, background: i === 2 ? M.orange : M.white, color: i === 2 ? M.white : M.ink, borderRadius: 34, padding: '22px 48px', boxShadow: '0 14px 30px rgba(0,0,0,0.18)', minWidth: vertical ? 620 : 560}}>
							<div style={{width: 110, height: 110, borderRadius: 999, background: i === 2 ? M.white : M.orange, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								<Icon k={it.icon} size={70} color={i === 2 ? M.orange : M.white} />
							</div>
							<span style={{fontFamily: F.latin, fontWeight: 800, fontSize: 84}}>{it.text}</span>
						</div>
					</div>
				);
			})}
			{items.map((it) => <Sfx key={it.text} at={it.at} s="pop2" v={0.4} />)}
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

const Formule: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {vertical, top, h, W, H} = useLay();
	const t0 = s(11.98);
	const soir = s(12.3) - t0;
	const we = s(13.12) - t0;
	const pres = s(13.8) - t0;
	const ligne = s(15.5) - t0;
	const cardY = vertical ? top + h * 0.6 : H * 0.58;
	const card = (at: number, from: number) => {
		const p = f < at ? 0 : spring({frame: f - at, fps: FPS, config: M.spring.bouncy});
		return {opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * from}px) scale(${0.85 + 0.15 * p})`};
	};
	return (
		<AbsoluteFill>
			<Cam id="es-formule" dur={dur} whipIn={null} whipOut="x" push={0.05} roll={0}>
				<Still src="mozon/italien/villa_10.2.jpg" dur={dur} pos="30% 50%" from={1.16} to={1.05} />
			</Cam>
			<div style={{position: 'absolute', left: 0, right: 0, top: vertical ? top + 60 : 110, display: 'flex', justifyContent: 'center', gap: 14}}>
				<Chip at={soir} icon="moon" text="في العشية" size={52} />
				<Chip at={we} icon="cal" text="Le week-end" size={52} latin from="left" />
			</div>
			<div style={{position: 'absolute', left: 50, right: 50, top: cardY, display: 'flex', gap: 24}}>
				<div style={{flex: 1, ...card(pres, -200)}}>
					<div style={{background: M.white, borderRadius: 30, padding: '26px 24px', boxShadow: '0 16px 34px rgba(0,0,0,0.35)', textAlign: 'center'}}>
						<Icon k="pin" size={86} color={M.orange} />
						<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: 52, color: M.ink}}>Présentiel</div>
						<div style={{fontFamily: F.latin, fontWeight: 600, fontSize: 34, color: '#5a5048'}}>dans notre école</div>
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
			<div style={{position: 'absolute', left: W / 2 - 60, top: cardY + (vertical ? 290 : 270), width: 120, textAlign: 'center', fontFamily: F.latin, fontWeight: 800, fontSize: 40, color: M.white, opacity: f > ligne ? 1 : 0, textShadow: '0 4px 14px rgba(0,0,0,0.6)'}}>ou</div>
			<Sfx at={soir} s="pop2" v={0.35} />
			<Sfx at={we} s="pop2" v={0.35} />
			<Sfx at={pres} s="hit" v={0.4} />
			<Sfx at={ligne} s="hit" v={0.4} />
			<Sfx at={dur - 5} s="whoosh" v={0.4} />
		</AbsoluteFill>
	);
};

const Test: React.FC<{dur: number}> = ({dur}) => {
	const {vertical, top, h, H} = useLay();
	const t0 = s(16.26);
	const grat = s(16.84) - t0;
	return (
		<AbsoluteFill>
			<Cam id="es-test" dur={dur} whipIn={null} whipOut="y" push={0.05} roll={0}>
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
	{from: 0, C: Hook},
	{from: s(2.36), C: Centre},
	{from: s(5.6), C: Profs},
	{from: s(9.1), C: Pourquoi},
	{from: s(11.98), C: Formule},
	{from: s(16.26), C: Test},
];
const CTA_AT = s(17.6);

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
		<Sequence from={CTA_AT} durationInFrames={ES_DUR - CTA_AT}>
			<CtaScene dur={ES_DUR - CTA_AT} place="Cours d'espagnol · رادس" />
		</Sequence>
		<MGrade />
		<Grain />
		<Vignette a={0.25} />
		<Audio src={staticFile('mozon/espagnol/voix_es_v2.wav')} volume={1.4} />
		<Audio
			src={staticFile('audio/v9/music9.wav')}
			loop
			volume={(fr) => {
				const up = interpolate(fr, [VOICE_END, VOICE_END + 10], [0.14, 0.45], {easing: M.ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				const out = interpolate(fr, [ES_DUR - 20, ES_DUR - 1], [1, 0], {easing: M.ease.in, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				return up * out;
			}}
		/>
	</AbsoluteFill>
);

export const ESPAGNOL2_VIDEOS = (['9x16', '4x5'] as const).map((fmt) => ({id: `MZES2-espagnol-${fmt}`, fmt, dur: ES_DUR}));
export const Espagnol2Video: React.FC<{id: string}> = ({id}) => (
	<FmtProvider fmt={ESPAGNOL2_VIDEOS.find((v) => v.id === id)!.fmt}>
		<Film />
	</FmtProvider>
);
