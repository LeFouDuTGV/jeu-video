# THE LAST VOYAGE — V2

Jeu pédagogique indépendant consacré à la décarbonation du transport maritime.

## Contenu
- `index.html` : structure de l'interface.
- `style.css` : design responsive, animations et habillage.
- `game.js` : progression, missions, QCM, timer, sauvegarde et codex.
- `questions.json` : banque de 24 questions avec explications et liens de référence.

## Publication GitHub Pages
1. Téléversez les quatre fichiers à la racine du dépôt.
2. Dans GitHub : **Settings → Pages**.
3. Choisissez **Deploy from a branch**, branche `main`, dossier `/ (root)`.
4. Enregistrez. Le jeu sera accessible à l'adresse GitHub Pages du dépôt.

## Test local
Le jeu utilise `fetch()` pour lire `questions.json`. Il faut donc le lancer avec un petit serveur local, et non ouvrir directement `index.html` en `file://`.

Avec Python :
```bash
python -m http.server 8000
```
Puis ouvrez http://localhost:8000

## Commandes de jeu
- Cliquez sur **Lire le briefing** pour commencer.
- Cliquez sur les lieux lumineux du navire pour déclencher les inspections.
- Répondez à une question par inspection.
- Une mauvaise réponse ne bloque pas la progression : l'explication et la source sont affichées.
- Le **Codex scientifique** conserve les notions découvertes.
- La progression est sauvegardée dans le stockage local du navigateur.

## Banque de questions
La banque contient 24 questions (4 par chapitre). Chaque question contient :
- un identifiant unique ;
- un chapitre et un niveau de difficulté ;
- quatre propositions et l'indice de la bonne réponse (index de 0 à 3) ;
- une explication pédagogique ;
- une référence et un lien.

Les affirmations chiffrées sont contextualisées. En particulier :
- les émissions ICCT sont exprimées en CO₂e100 « tank-to-wake » ;
- la part de 1,7 % correspond au CO₂e100, tandis que 2,3 % concerne le CO₂ seul ;
- le gain de 6,3 % de l'hélice à Nitinol est un résultat numérique dans des conditions hors-profil précises, pas une performance garantie ;
- les objectifs de l'OMI sur l'intensité carbone sont distingués des points de contrôle sur les émissions absolues ;
- les informations de CENAQ concernent les trois quais Fournel, Minerve et de la Corse du terminal Toulon Côte d'Azur, avec le périmètre de navires indiqué par la Métropole ;
- une formulation biosourcée n'est pas considérée automatiquement comme inoffensive.

## Limites et statut
La carte du navire est une représentation schématique créée pour le jeu. Les missions et dialogues sont fictifs. Ce jeu n'est ni un simulateur de navigation ni un outil de formation opérationnelle, et il ne constitue pas une publication officielle de CMA CGM.

## Références principales
- ICCT (2025), *Greenhouse gas emissions and air pollution from global shipping, 2016–2023* : https://theicct.org/publication/greenhouse-gas-emissions-and-air-pollution-from-global-shipping-2016-2023-apr25/
- Das & Kapuria (2019), *Adaptive pitch control of full-scale ship composite propeller using shape memory alloy* : https://journals.sagepub.com/doi/10.1177/1045389X19835957
- Weber & Esmaeili (2023), *Marine biofouling and the role of biocidal coatings* : https://pubmed.ncbi.nlm.nih.gov/37587856/
- Kontus & Kotta (2025), *Sustainable Marine Coatings* : https://www.mdpi.com/2079-6412/15/8/931
- OMI, *2023 IMO Strategy on Reduction of GHG Emissions from Ships* : https://www.imo.org/en/ourwork/environment/pages/2023-imo-strategy-on-reduction-of-ghg-emissions-from-ships.aspx
- CMA CGM, stratégie de décarbonation : https://www.cmacgm-group.com/fr/net-zero-carbone-2050
- Métropole Toulon Provence Méditerranée, CENAQ : https://metropoletpm.fr/grands-projets/connexion-electrique-des-navires-quai-cenaq
