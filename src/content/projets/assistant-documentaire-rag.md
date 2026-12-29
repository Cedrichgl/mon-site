---
name: Assistant documentaire RAG
headline: Un assistant qui répond à partir de vos documents, page à l’appui
seoTitle: 'Étude de cas : assistant documentaire RAG avec sources citées'
seoDescription: "Comment j’ai construit et déployé un assistant qui interroge contrats et procédures et cite la page exacte : architecture, choix techniques et limites."
order: 1
categories: [ia, backend]
problem: Retrouver une clause ou une règle interne oblige à rouvrir plusieurs documents, sans certitude d’avoir lu la bonne version.
summary: Une application web où l’on interroge jusqu’à dix documents en langage courant. Chaque réponse renvoie aux passages qui l’ont produite.
features:
  - Questions sur un ou plusieurs documents (PDF, Word, texte ou page web)
  - Sources cliquables avec document, page et passage surligné
  - Dossiers, historique et recherche dans les conversations
  - Export des réponses au format Word
  - Suppression complète des données en un clic
tech: [Python, FastAPI, LangChain, PostgreSQL, pgvector, OpenAI, Gemini, React, TypeScript, Docker, Helm]
cover: ../../assets/projets/ragprod-conversation.webp
coverAlt: Conversation avec l’assistant documentaire, réponse suivie du passage du contrat qui la justifie
gallery:
  - src: ../../assets/projets/ragprod-documents.webp
    alt: Bibliothèque de documents de l’assistant avec cases de sélection
    caption: La bibliothèque. On coche plusieurs documents, par exemple un contrat et son avenant, pour les interroger ensemble.
  - src: ../../assets/projets/ragprod-confidentialite.webp
    alt: Page Confidentialité et sécurité de l’assistant documentaire
    caption: La page de confidentialité dit quels fournisseurs reçoivent les données et combien de temps elles sont conservées.
demo: https://ragprod.srv1369915.hstgr.cloud/
demoNote: Session d’essai sans compte. N’y déposez pas de document confidentiel, les textes sont traités par des fournisseurs d’IA externes.
video: https://www.youtube.com/watch?v=BP9khiuS_ng
flow:
  - { title: Document, detail: 'PDF, Word, texte ou page web' }
  - { title: Découpage, detail: 'Extraits de 1 000 caractères qui se chevauchent' }
  - { title: Index vectoriel, detail: 'Embeddings stockés dans pgvector' }
  - { title: Recherche, detail: '4 à 6 passages les plus proches' }
  - { title: Réponse sourcée, detail: 'Texte en continu, puis sources' }
architecture: "Le backend FastAPI extrait le texte, le découpe avec LangChain et stocke les vecteurs dans PostgreSQL grâce à pgvector. Une seule base contient donc les comptes, les conversations et l’index, ce qui simplifie les sauvegardes et les suppressions. L’interface React reçoit la réponse au fil de sa rédaction. À chaque modification, GitHub Actions construit les images Docker et met à jour l’application sur un cluster Kubernetes léger (k3s) avec Helm."
validated:
  - Application déployée et accessible en ligne, avec une session d’essai sans inscription
  - Chaque question est limitée, côté serveur, aux documents de la session qui la pose
  - Les fichiers d’origine sont effacés après l’indexation, seul le texte extrait est conservé
  - Les sessions d’essai et leurs données sont supprimées automatiquement au bout de huit jours
  - Un document déjà présent est reconnu et réutilisé au lieu d’être indexé deux fois
lessons:
  - title: La citation compte autant que la réponse
    text: Une réponse sans source oblige à tout revérifier. Conserver le nom du document et la page dans chaque extrait dès l’indexation permet d’ouvrir directement le bon passage.
  - title: Le modèle doit pouvoir dire « je ne sais pas »
    text: La consigne limite la réponse aux extraits retrouvés et demande de signaler l’absence d’information. Cela réduit les réponses inventées sans les supprimer, d’où l’importance de la vérification humaine.
  - title: Changer de modèle doit rester facile
    text: L’application propose plusieurs modèles derrière la même interface. Cette séparation permet d’envisager un modèle ouvert hébergé en privé sans réécrire le reste.
service: { href: /assistant-ia-rag/, label: Développement d’assistants IA RAG, value: assistant-rag }
related: [agent-veille-juridique, saas-ready-backend]
---

## Présentation du projet

Cet assistant documentaire est une application web complète que j’ai conçue, développée et mise en ligne. L’utilisateur ajoute ses documents, pose une question comme il la poserait à un collègue et lit une réponse accompagnée de ses sources.

## Problématique initiale

Dans un cabinet ou une PME, l’information existe presque toujours : elle se trouve dans un contrat, un avenant, une procédure ou un compte rendu. Le temps se perd à la localiser. La recherche par mots-clés échoue dès que le document emploie un autre terme que la question, et un même sujet peut être réparti entre plusieurs fichiers.

## Objectif recherché

Obtenir une réponse exploitable en une seule question, avec le moyen de la contrôler tout de suite. L’outil devait aussi être utilisable sans formation et laisser à chacun la maîtrise de ses données.

## Solution développée

L’application repose sur le principe du [RAG, ou génération augmentée par la recherche](/assistant-ia-rag/). Les documents sont découpés en extraits, puis transformés en vecteurs qui représentent leur sens. À chaque question, les passages les plus proches sont retrouvés et transmis au modèle de langage, avec pour consigne de répondre uniquement à partir d’eux.

Quand la question porte sur plusieurs documents, chaque extrait est précédé du nom de son fichier. Le modèle peut ainsi préciser que le délai vient du contrat et que son exception figure dans l’avenant.
