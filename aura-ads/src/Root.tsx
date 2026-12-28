import React from 'react';
import {Composition, Folder} from 'remotion';
import {ADS, VO_TESTS} from './data/ads';
import {STILLS} from './data/stills';
import type {AdSpec, StillSpec} from './data/types';
import {AdStill} from './stills/AdStill';
import {AdVideo, adDuration} from './templates/AdVideo';
import {FORMATS, FPS} from './theme/brand';
import './theme/fonts';
import {WIN_STILLS, WinStill} from './v2/WinStill';
import {V3_STILLS, V3Still} from './v3/V3Still';
import {V4_VIDEOS, V4Video} from './v4/registry';
import {stageFor} from './v4/kit';
import {V5_VIDEOS, V5Video} from './v5/registry5';
import {V6_VIDEOS, V6Video} from './v6/registry6';
import {V7_VIDEOS, V7Video} from './v7/registry7';
import {V8_VIDEOS, V8Video} from './v8/Hook8';
import {V9_VIDEOS, V9Video} from './v9/Film9';
import {V10_VIDEOS, V10Video} from './v10/Film10';
import {V11_VIDEOS, V11Video} from './v11/Film11';
import {V12_VIDEOS, V12Video} from './v12/Ads12';
import {V13_VIDEOS, V13Video} from './v13/Ads13';
import {MOZON_VIDEOS, MozonVideo} from './mozon/Mozon';
import {ESPAGNOL_VIDEOS, EspagnolVideo} from './mozon/espagnol/Espagnol';
import {ESPAGNOL2_VIDEOS, Espagnol2Video} from './mozon/espagnol/Espagnol2';
import {LANGUES_VIDEOS, LanguesVideo} from './mozon/langues/Langues';
import {LANGUES2_VIDEOS, Langues2Video} from './mozon/langues/Langues2';
import {PROFS_VIDEOS, ProfsVideo} from './mozon/profs/ProfsAllemand';
import {PROFS_V2_VIDEOS, ProfsV2Video} from './mozon/profs/ProfsAllemandV2';
import {PROFS_V3_VIDEOS, ProfsV3Video} from './mozon/profs/ProfsAllemandV3';
import {PROFS_V4_VIDEOS, ProfsV4Video} from './mozon/profs/ProfsAllemandV4';
import {PROFS_V6_VIDEOS, ProfsV6Video} from './mozon/profs/ProfsAllemandV6';
import {PROFS_V7_VIDEOS, ProfsV7Video} from './mozon/profs/ProfsAllemandV7';
import {PROFS_V8_VIDEOS, ProfsV8Video} from './mozon/profs/ProfsAllemandV8';
import {PROFS_V9_VIDEOS, ProfsV9Video} from './mozon/profs/ProfsAllemandV9';
import {PROFS_V10_VIDEOS, ProfsV10Video} from './mozon/profs/ProfsAllemandV10';
import {PROFS_V11_VIDEOS, ProfsV11Video} from './mozon/profs/ProfsAllemandV11';
import {CHINOIS_JANV_VIDEOS, ChinoisJanvierVideo} from './mozon/chinois/ChinoisJanvier';
import {CHINOIS_JANV_V2_VIDEOS, ChinoisJanvierV2Video} from './mozon/chinois/ChinoisJanvierV2';
import {CHINOIS_JANV_V3_VIDEOS, ChinoisJanvierV3Video} from './mozon/chinois/ChinoisJanvierV3';
import {CHINOIS_JANV_V4_VIDEOS, ChinoisJanvierV4Video} from './mozon/chinois/ChinoisJanvierV4';
import {ALLEMAND_2027_VIDEOS, Allemand2027Video} from './mozon/allemand/Allemand2027';
import {AFFICHE_PROMO_2027, AffichePromo2027} from './mozon/allemand/AffichePromo2027';
import {MOZON_STATICS, MozonStatic} from './mozon/StaticsMozon';
import {MOZON_STATICS2, MozonStatic2} from './mozon/StaticsMozon2';
import {MOZON_STATICS3, MozonStatic3} from './mozon/StaticsMozon3';
import {ITALIEN_STILLS} from './mozon/italien/ItalienOverlay';
import {ITALIEN_STATICS, ItalienStaticComp} from './mozon/italien/StaticItalien';

/** Identifiant = nom du fichier final (les « - » deviennent « _ »). */
export const adId = (ad: AdSpec) => {
	const secs = Math.round(adDuration(ad) / FPS);
	return `AURA-${ad.concept}-${ad.slug}-${ad.format}-${secs}s-${ad.variant}`;
};
/** Les images sont rendues à cette frame : toutes les animations sont terminées. */
export const STILL_FRAME = 150;
export const stillId = (s: StillSpec) => `AURA-${s.concept}-${s.slug}-${s.format}-${s.variant}`;

const byConcept = <T extends {concept: string}>(items: T[]) => {
	const m = new Map<string, T[]>();
	for (const it of items) m.set(it.concept, [...(m.get(it.concept) ?? []), it]);
	return [...m.entries()];
};

export const Root: React.FC = () => (
	<>
		<Folder name="Videos">
			{byConcept([...ADS, ...VO_TESTS]).map(([concept, ads]) => (
				<Folder key={concept} name={concept}>
					{ads.map((ad) => (
						<Composition
							key={adId(ad)}
							id={adId(ad)}
							component={AdVideo}
							durationInFrames={adDuration(ad)}
							fps={FPS}
							width={FORMATS[ad.format].width}
							height={FORMATS[ad.format].height}
							defaultProps={{ad}}
						/>
					))}
				</Folder>
			))}
		</Folder>
		<Folder name="Images">
			{byConcept(STILLS).map(([concept, stills]) => (
				<Folder key={concept} name={concept}>
					{stills.map((s) => (
						<Composition
							key={stillId(s)}
							id={stillId(s)}
							component={AdStill}
							durationInFrames={STILL_FRAME + 1}
							fps={FPS}
							width={FORMATS[s.format].width}
							height={FORMATS[s.format].height}
							defaultProps={{spec: s}}
						/>
					))}
				</Folder>
			))}
		</Folder>
		<Folder name="V2-Images">
			{WIN_STILLS.map((s) => (
				<Composition key={s.id} id={s.id} component={WinStill} durationInFrames={1} fps={FPS} width={1080} height={1350} defaultProps={{spec: s}} />
			))}
		</Folder>
		<Folder name="V3-Images">
			{V3_STILLS.map((s) => (
				<Composition key={s.id} id={s.id} component={V3Still} durationInFrames={1} fps={FPS} width={1080} height={1350} defaultProps={{spec: s}} />
			))}
		</Folder>
		<Folder name="V4-Videos">
			{V4_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V4Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V5-Long">
			{V5_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V5Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V6">
			{V6_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V6Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V7">
			{V7_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V7Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V8">
			{V8_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V8Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V9">
			{V9_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V9Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V10">
			{V10_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V10Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V11">
			{V11_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V11Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V12">
			{V12_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V12Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="V13">
			{V13_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={V13Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Images">
			{MOZON_STATICS.map((s) => (
				<Composition key={s.id} id={s.id} component={MozonStatic} durationInFrames={1} fps={FPS} width={s.W} height={s.H} defaultProps={{id: s.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Images-V2">
			{MOZON_STATICS2.map((s) => (
				<Composition key={s.id} id={s.id} component={MozonStatic2} durationInFrames={1} fps={FPS} width={s.W} height={s.H} defaultProps={{id: s.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Images-V3">
			{MOZON_STATICS3.map((s) => (
				<Composition key={s.id} id={s.id} component={MozonStatic3} durationInFrames={1} fps={FPS} width={s.W} height={s.H} defaultProps={{id: s.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Italien-Images">
			{ITALIEN_STATICS.map((s) => (
				<Composition key={s.id} id={s.id} component={ItalienStaticComp} durationInFrames={1} fps={FPS} width={s.W} height={s.H} defaultProps={{id: s.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Italien">
			{ITALIEN_STILLS.map((s) => (
				<Composition key={s.id} id={s.id} component={s.C} durationInFrames={1} fps={FPS} width={1080} height={1920} />
			))}
		</Folder>
		<Folder name="AlMozon-Affiche-Promo-2027">
			{AFFICHE_PROMO_2027.map((v) => (
				<Composition key={v.id} id={v.id} component={AffichePromo2027} durationInFrames={1} fps={FPS} width={v.W} height={v.H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Allemand-2027">
			{ALLEMAND_2027_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={Allemand2027Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Chinois-Janvier-V4">
			{CHINOIS_JANV_V4_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ChinoisJanvierV4Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Chinois-Janvier-V3">
			{CHINOIS_JANV_V3_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ChinoisJanvierV3Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Chinois-Janvier-V2">
			{CHINOIS_JANV_V2_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ChinoisJanvierV2Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Chinois-Janvier">
			{CHINOIS_JANV_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ChinoisJanvierVideo} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V11">
			{PROFS_V11_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV11Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V10">
			{PROFS_V10_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV10Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V9">
			{PROFS_V9_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV9Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V8">
			{PROFS_V8_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV8Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V7">
			{PROFS_V7_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV7Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V6">
			{PROFS_V6_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV6Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V4">
			{PROFS_V4_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV4Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V3">
			{PROFS_V3_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV3Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand-V2">
			{PROFS_V2_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsV2Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Profs-Allemand">
			{PROFS_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={ProfsVideo} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Langues-V2">
			{LANGUES2_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={Langues2Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Langues">
			{LANGUES_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={LanguesVideo} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Espagnol-V2">
			{ESPAGNOL2_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={Espagnol2Video} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon-Espagnol">
			{ESPAGNOL_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={EspagnolVideo} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
		<Folder name="AlMozon">
			{MOZON_VIDEOS.map((v) => (
				<Composition key={v.id} id={v.id} component={MozonVideo} durationInFrames={v.dur} fps={FPS} width={stageFor(v.fmt).W} height={stageFor(v.fmt).H} defaultProps={{id: v.id}} />
			))}
		</Folder>
	</>
);
