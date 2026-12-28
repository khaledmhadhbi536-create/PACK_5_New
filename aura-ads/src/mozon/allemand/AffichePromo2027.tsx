import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F} from '../../theme/brand';
import {Flag} from '../langues/Flags';
import {Icon} from '../Mozon';
import {M} from '../themeMozon';

/**
 * Affiche « PROMO 2027 » · allemand · Al Mozon × Mikaels (Radès). 4:5 (WhatsApp / fil) et 9:16 (Stories / statut).
 * Infos client (28/12/2026) : démarrage 4 janvier 2027 ; A1 complet (A1.1 + A1.2, 60 h) 500 DT au lieu de 700 ;
 * A2 complet (A2.1 + A2.2, 60 h) 500 au lieu de 700 ; B1 (B1.1 + B1.2) et B2 (B2.1 + B2.2), 100 h, 700 au lieu de 850 ; offre limitée.
 * Horaires : accéléré lun → ven 14h-17h ; soir A ven, dim, lun 18h-21h ; soir B mar, jeu, dim 18h30-21h30 ; week-end : samedi (horaire pas encore fixé, case laissée vide) et dimanche 9h-13h.
 * Choc visuel : étoile « −200 DT », prix barrés en rouge, « 2027 » géant.
 */

type Fmt = '4x5' | '9x16';
const SIZE: Record<Fmt, {W: number; H: number}> = {'4x5': {W: 1080, H: 1350}, '9x16': {W: 1080, H: 1920}};
const RED = '#E11D2E';

const Burst: React.FC<{size: number; children: React.ReactNode}> = ({size, children}) => {
	const n = 18;
	const pts = Array.from({length: n * 2}, (_, i) => {
		const r = i % 2 ? 0.8 : 1;
		const a = (i * Math.PI) / n - Math.PI / 2;
		return `${50 + 50 * r * Math.cos(a)},${50 + 50 * r * Math.sin(a)}`;
	}).join(' ');
	return (
		<div style={{position: 'relative', width: size, height: size, transform: 'rotate(10deg)', filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))'}}>
			<svg viewBox="0 0 100 100" width={size} height={size} style={{position: 'absolute', inset: 0}}>
				<polygon points={pts} fill={RED} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: M.white, fontFamily: F.latin, fontWeight: 900, lineHeight: 0.95, textAlign: 'center'}}>{children}</div>
		</div>
	);
};

const Price: React.FC<{lvl: string; sub: string[]; old: number; now: number; v: boolean}> = ({lvl, sub, old, now, v}) => (
	<div style={{flex: 1, background: M.white, borderRadius: 30, overflow: 'hidden', boxShadow: '0 16px 34px rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
		<div style={{width: '100%', background: M.ink, color: M.white, textAlign: 'center', padding: v ? '14px 0 10px' : '10px 0 8px'}}>
			<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 58 : 50, lineHeight: 1}}>{lvl}</div>
			<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: v ? 24 : 21, color: M.orange, marginTop: 6}}>{sub[0]}</div>
			<div style={{fontFamily: F.latin, fontWeight: 700, fontSize: v ? 21 : 18, opacity: 0.75}}>{sub[1]}</div>
		</div>
		<div style={{position: 'relative', fontFamily: F.latin, fontWeight: 800, fontSize: v ? 36 : 31, color: '#8A817A', marginTop: v ? 14 : 8}}>
			{old} DT
			<div style={{position: 'absolute', left: -8, right: -8, top: '50%', height: 7, background: RED, borderRadius: 4, transform: 'rotate(-10deg)'}} />
		</div>
		<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 76 : 64, color: M.orange, lineHeight: 1, margin: v ? '4px 0 16px' : '2px 0 10px'}}>
			{now}
			<span style={{fontSize: v ? 30 : 26}}> DT</span>
		</div>
	</div>
);

/** rows : un horaire par jour (une case vide = horaire pas encore fixé). */
const Slot: React.FC<{n: string; name: string; days: string; hours?: string; rows?: [string, string][]; v: boolean; hot?: boolean}> = ({n, name, days, hours, rows, v, hot}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 16, background: hot ? M.orange : 'rgba(255,255,255,0.96)', color: hot ? M.white : M.ink, borderRadius: 22, padding: v ? '14px 20px' : '9px 16px'}}>
		<div style={{width: v ? 58 : 48, height: v ? 58 : 48, borderRadius: 14, background: hot ? M.white : M.ink, color: hot ? M.orange : M.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.latin, fontWeight: 900, fontSize: v ? 34 : 28, flexShrink: 0}}>{n}</div>
		<div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
			<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 34 : 29, lineHeight: 1.1}}>{name}</div>
			<div style={{fontFamily: F.latin, fontWeight: 700, fontSize: v ? 25 : 22, opacity: 0.85}}>{days}</div>
		</div>
		{rows ? (
			<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
				{rows.map(([d, h]) => (
					<div key={d} style={{display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12}}>
						<span style={{fontFamily: F.latin, fontWeight: 700, fontSize: v ? 24 : 21, opacity: 0.8}}>{d}</span>
						{h ? (
							<span style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 30 : 26, whiteSpace: 'nowrap', minWidth: v ? 190 : 165, textAlign: 'right'}}>{h}</span>
						) : (
							<span style={{display: 'inline-block', width: v ? 190 : 165, height: v ? 34 : 30, borderRadius: 8, border: '2px dashed rgba(23,19,15,0.35)'}} />
						)}
					</div>
				))}
			</div>
		) : (
			<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 34 : 29, whiteSpace: 'nowrap'}}>{hours}</div>
		)}
	</div>
);

const Poster: React.FC<{fmt: Fmt}> = ({fmt}) => {
	const v = fmt === '9x16';
	const {H} = SIZE[fmt];
	const pad = 56;
	return (
		<AbsoluteFill style={{background: M.ink, overflow: 'hidden'}}>
			{/* photo d'une vraie classe du centre, assombrie */}
			<Img src={staticFile('mozon/allemand2027/bg_classe.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', filter: 'brightness(0.42) saturate(1.1)'}} />
			<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(23,19,15,0.25) 0%, rgba(23,19,15,0.55) 35%, rgba(23,19,15,0.92) 62%, ${M.ink} 100%)`}} />
			{/* confettis */}
			{Array.from({length: 28}).map((_, i) => {
				// seulement dans les marges (gauche / droite) et au-dessus de la marque : jamais sur un texte
				const side = i % 2 ? 1036 - ((i * 7) % 30) : 6 + ((i * 11) % 30);
				const x = i < 12 ? (i * 97) % 1080 : side;
				const y = i < 12 ? (v ? 120 + ((i * 53) % 130) : -6 + ((i * 7) % 20)) : (v ? 260 : 40) + ((i * 89) % (v ? 1100 : 700));
				return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 24, borderRadius: 3, background: [M.orange, '#FFCE00', RED, M.white][i % 4], opacity: 0.85, transform: `rotate(${(i * 47) % 180}deg)`}} />;
			})}

			<div style={{position: 'absolute', left: pad, right: pad, top: v ? 250 : 44, bottom: v ? 170 : 40, display: 'flex', flexDirection: 'column', gap: v ? 26 : 16}}>
				{/* marque */}
				<div style={{display: 'flex', justifyContent: 'center'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(23,19,15,0.75)', border: `3px solid ${M.orange}`, borderRadius: 999, padding: '8px 26px'}}>
						<Img src={staticFile('mozon/logo_blanc.png')} style={{height: v ? 44 : 38}} />
						<span style={{fontFamily: F.latin, fontWeight: 800, fontSize: v ? 30 : 27, color: M.white}}>Mikaels Institut <span style={{color: M.orange}}>×</span> Al Mozon Academy</span>
					</div>
				</div>

				{/* titre choc */}
				<div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
						<div style={{borderRadius: 8, overflow: 'hidden', border: `3px solid ${M.white}`, lineHeight: 0}}>
							<Flag k="de" w={v ? 84 : 70} />
						</div>
						<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 62 : 52, color: M.white, letterSpacing: 2}}>PROMO</div>
					</div>
					<div style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 250 : 200, color: M.orange, lineHeight: 0.9, letterSpacing: -4, WebkitTextStroke: `12px ${M.white}`, paintOrder: 'stroke fill', textShadow: `0 0 60px ${M.glow}`}}>2027</div>
					<div style={{fontFamily: F.latin, fontWeight: 800, fontSize: v ? 42 : 36, color: M.white, marginTop: 8}}>
						Cours d'allemand · <span style={{color: M.orange}}>démarrage 4 janvier</span>
					</div>
					<div style={{position: 'absolute', right: -10, top: v ? -10 : -20}}>
						<Burst size={v ? 300 : 250}>
							<span style={{fontSize: v ? 40 : 34}}>jusqu'à</span>
							<span style={{fontSize: v ? 96 : 80}}>-200</span>
							<span style={{fontSize: v ? 50 : 42}}>DT</span>
						</Burst>
					</div>
				</div>

				{/* prix barrés */}
				<div style={{display: 'flex', gap: 12}}>
					<Price lvl="A1" sub={['A1.1 + A1.2', 'complet · 60 heures']} old={700} now={500} v={v} />
					<Price lvl="A2" sub={['A2.1 + A2.2', 'complet · 60 heures']} old={700} now={500} v={v} />
					<Price lvl="B1" sub={['B1.1 + B1.2', '100 heures']} old={850} now={700} v={v} />
					<Price lvl="B2" sub={['B2.1 + B2.2', '100 heures']} old={850} now={700} v={v} />
				</div>

				{/* horaires */}
				<div style={{display: 'flex', flexDirection: 'column', gap: v ? 12 : 8}}>
					<Slot n="1" name="Accéléré" days="Lundi · Mardi · Mercredi · Jeudi · Vendredi" hours="14h → 17h" v={v} hot />
					<Slot n="2" name="Soir A" days="Vendredi · Dimanche · Lundi" hours="18h → 21h" v={v} />
					<Slot n="3" name="Soir B" days="Mardi · Jeudi · Dimanche" hours="18h30 → 21h30" v={v} />
					<Slot n="4" name="Week-end" days="Samedi · Dimanche" rows={[["Samedi", ""], ["Dimanche", "9h → 13h"]]} v={v} />
				</div>

				{/* bas : urgence + WhatsApp */}
				<div style={{marginTop: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: v ? 18 : 12}}>
					<div style={{display: 'flex', gap: 14, flexDirection: v ? 'column' : 'row', alignItems: 'center'}}>
						<div style={{whiteSpace: 'nowrap', background: RED, color: M.white, borderRadius: 999, padding: '8px 26px', fontFamily: F.latin, fontWeight: 900, fontSize: v ? 34 : 29}}>⚠ Offre limitée · places limitées</div>
						<div style={{whiteSpace: 'nowrap', background: M.white, color: M.ink, borderRadius: 999, padding: '8px 26px', fontFamily: F.latin, fontWeight: 800, fontSize: v ? 34 : 29}}>Test de niveau gratuit</div>
					</div>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#25D366', color: M.white, borderRadius: 999, padding: v ? '14px 44px 16px 30px' : '10px 40px 12px 26px', boxShadow: '0 14px 30px rgba(0,0,0,0.35)'}}>
						<Icon k="wa" size={v ? 64 : 54} color={M.white} />
						<span style={{fontFamily: F.latin, fontWeight: 900, fontSize: v ? 72 : 60, letterSpacing: 1}}>99 008 008</span>
					</div>
					<div dir="rtl" style={{fontFamily: F.body, fontWeight: 800, fontSize: v ? 34 : 29, color: M.white, opacity: 0.9}}>رادس · <span dir="ltr" style={{fontFamily: F.latin}}>Al Mozon Academy</span></div>
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: H * 0.006, background: M.orange}} />
		</AbsoluteFill>
	);
};

export const AFFICHE_PROMO_2027 = (['4x5', '9x16'] as Fmt[]).map((fmt) => ({id: `MZ-affiche-promo-2027-${fmt}`, fmt, ...SIZE[fmt]}));
export const AffichePromo2027: React.FC<{id: string}> = ({id}) => <Poster fmt={AFFICHE_PROMO_2027.find((x) => x.id === id)!.fmt} />;
