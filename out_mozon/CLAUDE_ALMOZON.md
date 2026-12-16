# Al Mozon Academy × Mikaels Institut : règles du projet

(À copier dans le dossier ALMOZON du PC sous le nom `CLAUDE.md`.)

Avant tout travail, utiliser les skills installés (`~/.claude/skills/`) :
- **Vidéo** : `remotion-motion-graphics` (lire avant tout code Remotion), `remotion-best-practices`, `remotion-captions`, `remotion-render`, `ffmpeg-skill`, `video`.
- **Textes de pub** : `ad-creative`, `copywriting`, `copy-editing`, `marketing-psychology`, `offers`, `pricing`.
- **Meta Ads** : `meta-ads`, `ads-meta`, `ads-creative`, `ads-budget`, `ads-test`.

## Le centre
- **Al Mozon Academy**, centre de langues à **Radès**. On écrit رادس, jamais راداس.
- **Fusion avec Mikaels Institut** : toujours « Mikaels Institut × Al Mozon Academy », avec Mikaels au-dessus.
- **WhatsApp : 99 008 008.** L'ancien numéro 29 66 38 46 ne doit jamais apparaître.
- **Centre homologué par l'État, diplôme homologué.**
- **Formats** : cours en présentiel à Radès (dire « l'école », jamais « villa ») ou en ligne partout en Tunisie. Horaires matin, soir ou week-end, selon la disponibilité.
- **Toujours mentionner** : test de niveau gratuit.

## Prix (décembre 2026)
- **Allemand A1 / A2** : 60 h, 700 DT chacun. Recommandation : −25 % seulement sur A1 / A2, soit 525 DT.
- **Allemand B1 / B2** : 100 h, 850 DT chacun, sans remise ; au maximum −10 %.
- **Pack Ausbildung** (de zéro au B1, avec CV, lettre et entretien) : 6 × 320 DT par mois.
- **Prof** : 25 DT par heure de cours. Ouvrir un groupe à partir de 6 élèves, jamais en dessous de 4.

## Vidéos
- **Voix** : derja tunisienne mélangée au français, **Gemini TTS, voix Fenrir, modèle `gemini-3.8-flash-tts` uniquement**. Une seule prise par vidéo, **jamais de modèle de secours**. Sur le PC, il faut une clé `GEMINI_API_KEY`.
- **Vérifier le texte de la voix** avec faster-whisper (modèle medium).
- **Finitions ffmpeg-skill** : son à −14 LUFS (`loudness.py -I -14 --tp -1`), couleurs BT.709 (`color.py --retag bt709`), puis `check.py` avant de livrer (`--platform reels`, et `--platform facebook --aspect 4:5`).
- **Formats livrés** : 9:16 et 4:5.
- **Chaque nouvelle vidéo = un nouveau dossier.** Ne jamais modifier les anciennes versions.
- **Interdits** :
  - logos ou textes d'autres marques ;
  - plans avec un drapeau qui ne correspond pas à la langue de la vidéo ;
  - vin ou alcool à l'image ;
  - toute donnée personnelle visible : l'attestation doit toujours être floutée.
- **Vidéo espagnole** : commencer par « ¡Hola! ».
- **Quand on demande « la dernière vidéo »**, envoyer la version la plus récente, jamais la v1.

## Projet de référence
Dépôt GitHub `khaledmhadhbi536-create/PACK_5_New`, branche `claude/v6-campagne1`.
- `aura-ads/src/mozon/` : compositions Remotion Al Mozon (Mozon.tsx, statiques, italien, espagnol, langues).
- `out_mozon/CATALOGUE.md` : textes Ads Manager.
- `out_veille/` : veille des prix, grille de prix, stratégie des 7 salles, emploi du temps.
