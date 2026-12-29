---
name: Agent de veille juridique
headline: Un agent IA qui lit l’actualité juridique et ne remonte que l’utile
seoTitle: 'Étude de cas : agent IA de veille juridique automatisée'
seoDescription: "Un agent qui surveille chaque jour Légifrance, la Cour de cassation et des flux RSS, trie les publications selon votre sujet et les résume."
order: 2
categories: [ia, automatisation]
problem: Suivre l’actualité réglementaire demande de parcourir chaque jour plusieurs sites, pour quelques contenus réellement utiles.
summary: L’agent collecte les nouveautés à heure fixe, écarte ce qui ne concerne pas le sujet décrit et résume le reste en deux phrases.
features:
  - Sujet de veille décrit en langage courant
  - Sources officielles par API et flux RSS ou Atom au choix
  - Tri de chaque publication, résumé et raison de son intérêt
  - Heure de passage et fuseau horaire réglables
  - Passage d’un article à la conversation documentaire en un clic
tech: [Python, FastAPI, LangChain, Pydantic, PostgreSQL, OpenAI, Gemini, API PISTE, React]
cover: ../../assets/projets/veille-remontees.webp
coverAlt: Écran de veille juridique avec les contenus retenus par l’agent et leur résumé
demo: https://ragprod.srv1369915.hstgr.cloud/
demoNote: L’agent se trouve dans l’onglet « Veille juridique » de l’assistant documentaire.
flow:
  - { title: Collecte, detail: 'API officielles et flux RSS' }
  - { title: Dédoublonnage, detail: 'Ce qui a été vu est écarté' }
  - { title: Tri par le modèle, detail: 'Verdict structuré pour chaque contenu' }
  - { title: Résumé, detail: 'Deux phrases et une raison' }
  - { title: Lecture, detail: 'Filtres lu, non lu, par source' }
architecture: "Un planificateur intégré au backend vérifie régulièrement quelles veilles sont dues. Chacune est réservée par un verrou PostgreSQL, si bien que deux instances du serveur ne traitent jamais la même. Le modèle doit répondre selon un schéma Pydantic : un verdict, un résumé et une raison pour chaque contenu. Si le premier modèle est indisponible, l’agent essaie le suivant."
validated:
  - Connecteurs développés pour le Journal officiel (Légifrance) et les décisions de la Cour de cassation (Judilibre)
  - Exécution quotidienne à l’heure choisie, dans le fuseau horaire de l’utilisateur
  - Un lot dont l’analyse échoue n’est pas perdu, il est repris au passage suivant
  - Une source inaccessible est signalée sans bloquer les autres
  - Comportement du planificateur et du tri couvert par des tests automatisés
lessons:
  - title: Un agent fiable est d’abord un processus fiable
    text: Verrous, reprises et signalement des erreurs représentent plus de travail que l’appel au modèle. C’est ce qui permet de laisser tourner l’agent sans surveillance permanente.
  - title: Imposer un format de réponse
    text: Un verdict structuré se contrôle, s’enregistre et se filtre. Un texte libre aurait demandé une étape d’interprétation fragile.
  - title: Les contenus lus sont des données, pas des ordres
    text: Une page web peut contenir des instructions destinées à détourner un modèle. La consigne de l’agent lui demande explicitement de les ignorer, et il ne dispose d’aucun droit d’action sensible.
service: { href: /developpement-agents-ia/, label: Développement d’agents IA, value: agent-ia }
related: [assistant-documentaire-rag, cadence-prospection]
---

## Présentation du projet

Cet agent complète [l’assistant documentaire](/projets/assistant-documentaire-rag/). Il travaille sans qu’on le sollicite : chaque jour, il consulte les sources choisies et prépare une courte liste de lectures.

## Problématique initiale

Une veille faite à la main devient vite irrégulière. Les sources sont nombreuses, la plupart des publications ne concernent pas l’activité suivie, et il faut les ouvrir pour s’en rendre compte.

## Objectif recherché

Remplacer la lecture exhaustive par une sélection commentée, tout en gardant l’accès direct au texte d’origine. L’agent aide à décider quoi lire, il ne donne pas d’avis juridique.

## Solution développée

L’utilisateur décrit son sujet avec ses mots, par exemple les sanctions relatives au RGPD qui concernent les PME. L’agent récupère les dernières publications de chaque source, écarte celles qu’il connaît déjà et soumet les autres au modèle par lots. Seuls les contenus jugés pertinents apparaissent, avec un résumé factuel et la raison pour laquelle ils ont été retenus.
