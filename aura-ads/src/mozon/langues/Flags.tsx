import React from 'react';

/** Drapeaux dessinés en SVG (rapport 3:2). Aucun logo ni texte de marque. */
export type FlagK = 'es' | 'de' | 'gb' | 'fr' | 'cn' | 'ru' | 'tr' | 'it';

const star = (cx: number, cy: number, r: number, rot = 0) => {
	const pts: string[] = [];
	for (let i = 0; i < 10; i++) {
		const a = rot + (Math.PI / 5) * i - Math.PI / 2;
		const rr = i % 2 === 0 ? r : r * 0.382;
		pts.push(`${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`);
	}
	return pts.join(' ');
};

export const Flag: React.FC<{k: FlagK; w: number; wave?: number}> = ({k, w, wave = 0}) => {
	const h = (w * 2) / 3;
	const body = (() => {
		switch (k) {
			case 'es':
				return (
					<>
						<rect width={60} height={40} fill="#AA151B" />
						<rect y={10} width={60} height={20} fill="#F1BF00" />
					</>
				);
			case 'de':
				return (
					<>
						<rect width={60} height={13.34} fill="#000" />
						<rect y={13.33} width={60} height={13.34} fill="#DD0000" />
						<rect y={26.66} width={60} height={13.34} fill="#FFCE00" />
					</>
				);
			case 'gb':
				return (
					<>
						<rect width={60} height={40} fill="#012169" />
						<path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" strokeWidth={8} />
						<path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth={2.6} />
						<path d="M30,0 V40 M0,20 H60" stroke="#fff" strokeWidth={12} />
						<path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth={7} />
					</>
				);
			case 'fr':
				return (
					<>
						<rect width={20} height={40} fill="#002395" />
						<rect x={20} width={20} height={40} fill="#fff" />
						<rect x={40} width={20} height={40} fill="#ED2939" />
					</>
				);
			case 'it':
				return (
					<>
						<rect width={20} height={40} fill="#009246" />
						<rect x={20} width={20} height={40} fill="#fff" />
						<rect x={40} width={20} height={40} fill="#CE2B37" />
					</>
				);
			case 'cn':
				return (
					<>
						<rect width={60} height={40} fill="#EE1C25" />
						<polygon points={star(10, 10, 6)} fill="#FFFF00" />
						{[
							[20, 4],
							[24, 8],
							[24, 14],
							[20, 18],
						].map(([x, y], i) => (
							<polygon key={i} points={star(x, y, 2, Math.atan2(10 - y, 10 - x) + Math.PI / 2)} fill="#FFFF00" />
						))}
					</>
				);
			case 'ru':
				return (
					<>
						<rect width={60} height={13.34} fill="#fff" />
						<rect y={13.33} width={60} height={13.34} fill="#0039A6" />
						<rect y={26.66} width={60} height={13.34} fill="#D52B1E" />
					</>
				);
			case 'tr':
				return (
					<>
						<rect width={60} height={40} fill="#E30A17" />
						<circle cx={22} cy={20} r={10} fill="#fff" />
						<circle cx={24.5} cy={20} r={8} fill="#E30A17" />
						<polygon points={star(33, 20, 4.4, -Math.PI / 2 + Math.PI / 10 + Math.PI / 2)} fill="#fff" />
					</>
				);
		}
	})();
	return (
		<svg width={w} height={h} viewBox="0 0 60 40" style={{borderRadius: w * 0.05, boxShadow: '0 12px 28px rgba(0,0,0,0.28)', transform: wave ? `perspective(800px) rotateY(${wave * 8}deg) skewY(${wave * 1.5}deg)` : undefined, overflow: 'hidden'}}>
			<clipPath id={`c-${k}`}>
				<rect width={60} height={40} rx={3} />
			</clipPath>
			<g clipPath={`url(#c-${k})`}>{body}</g>
		</svg>
	);
};

export const LANGS: {k: FlagK; name: string; hello: string}[] = [
	{k: 'es', name: 'Espagnol', hello: '¡Hola!'},
	{k: 'de', name: 'Allemand', hello: 'Hallo!'},
	{k: 'gb', name: 'Anglais', hello: 'Hello!'},
	{k: 'fr', name: 'Français', hello: 'Bonjour!'},
	{k: 'cn', name: 'Chinois', hello: '你好!'},
	{k: 'ru', name: 'Russe', hello: 'Привет!'},
	{k: 'tr', name: 'Turc', hello: 'Merhaba!'},
];
