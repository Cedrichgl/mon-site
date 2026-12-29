---
name: Cadence, prospection B2B
headline: Une application de prospection où l’IA prépare et l’humain envoie
seoTitle: 'Étude de cas : Cadence, application de prospection B2B avec IA'
seoDescription: "Recherche de prospects chaque matin, séquences de messages et suivi des réponses : comment Cadence automatise la préparation sans envoyer à votre place."
order: 3
categories: [automatisation, ia, backend]
problem: Chercher des prospects, rédiger les relances et se souvenir de qui relancer occupe des heures chaque semaine.
summary: Cadence trouve de nouveaux contacts chaque matin, prépare le message du jour pour chacun et suit l’avancement jusqu’au rendez-vous.
features:
  - Recherche quotidienne dans l’annuaire officiel des entreprises et sur le web
  - Séquences de messages LinkedIn et email, avec délais réglables
  - Rédaction ou retouche d’une séquence par IA à partir d’une consigne
  - Liste des messages du jour, à relire puis envoyer soi-même
  - Tableau de bord par campagne, import et export CSV
tech: [Python, FastAPI, SQLAlchemy, PostgreSQL, Alembic, OpenAI, React, Docker, GitHub Actions]
cover: ../../assets/projets/cadence-aujourdhui.webp
coverAlt: Écran Aujourd’hui de Cadence avec un email prêt à relire et à envoyer
gallery:
  - src: ../../assets/projets/cadence-tableau-de-bord.webp
    alt: Tableau de bord de Cadence avec messages envoyés et entonnoir de conversion
    caption: Le tableau de bord d’une campagne. Les chiffres affichés sont fictifs.
  - src: ../../assets/projets/cadence-sequences.webp
    alt: Éditeur de séquence de messages dans Cadence
    caption: L’éditeur de séquences, avec les variables remplacées automatiquement pour chaque prospect.
flow:
  - { title: Ciblage, detail: 'Activité, département, taille, fonction' }
  - { title: Recherche du matin, detail: 'Annuaire officiel et web' }
  - { title: Séquence, detail: 'Étapes et délais par prospect' }
  - { title: Validation, detail: 'Relecture et envoi manuels' }
  - { title: Suivi, detail: 'Réponses, relances, rendez-vous' }
architecture: "L’API FastAPI sépare les routes, la logique métier et les modèles de données. Les dates d’échéance sont calculées directement par PostgreSQL, ce qui garde la liste du jour exacte sans tâche de mise à jour. La recherche quotidienne tourne en dehors de l’API, planifiée par GitHub Actions. L’interface est écrite en React."
validated:
  - Plus de 90 tests automatisés sur l’API, lancés à chaque modification
  - Aucun message n’est envoyé automatiquement, l’utilisateur garde la main sur chaque envoi
  - Une adresse email proposée par l’IA n’est conservée que si elle figure dans les pages consultées
  - La source de chaque prospect est enregistrée dans sa fiche
  - Les jetons consommés par chaque recherche sont suivis pour maîtriser le coût
lessons:
  - title: Vérifier ce que l’IA affirme
    text: Un modèle peut inventer une adresse plausible. Contrôler sa présence mot pour mot dans les notes de recherche coûte quelques lignes de code et évite d’écrire à une adresse inexistante.
  - title: Garder l’humain à l’étape qui engage
    text: L’automatisation porte sur la recherche, la rédaction et le rappel. L’envoi reste manuel, parce que c’est lui qui engage la relation et la réputation de l’expéditeur.
  - title: Réserver l’IA à ce qui en a besoin
    text: Pour la France, l’annuaire officiel fournit des données structurées et gratuites. La recherche par IA n’intervient que là où une telle source manque.
service: { href: /developpement-agents-ia/, label: Automatisation de processus et agents IA, value: agent-ia }
related: [agent-veille-juridique, saas-ready-backend]
---

## Présentation du projet

Cadence est une application de prospection B2B que j’ai d’abord construite pour mon propre usage. Elle réunit la recherche de contacts, la rédaction des messages et le suivi des relances.

## Problématique initiale

La prospection s’appuie souvent sur un tableur, une boîte mail et une bonne mémoire. Les relances se perdent, les messages deviennent génériques faute de temps, et personne ne sait vraiment quelle approche fonctionne.

## Objectif recherché

Ouvrir une seule page le matin et y trouver ce qu’il y a à faire : qui contacter, par quel canal, avec quel message. La règle de départ était claire, rien ne devait partir sans relecture.

## Solution développée

Un ciblage décrit les entreprises recherchées. Chaque matin, une tâche planifiée ajoute de nouveaux prospects issus de l’annuaire officiel des entreprises et, hors de France, d’une recherche web menée par IA. Chaque contact suit ensuite une séquence : l’application calcule l’échéance, remplit le message et l’ouvre dans la messagerie.
