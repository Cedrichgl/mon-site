---
name: Pipeline CoinGecko
headline: Un pipeline Python, de l’API publique à une API interrogeable
seoTitle: 'Étude de cas : pipeline de données Python, PostgreSQL et FastAPI'
seoDescription: "Collecte paginée, gestion des limites d’appel, chargement sans doublon et exposition par API : un pipeline de données complet sur CoinGecko."
order: 6
categories: [data, backend]
problem: Une API externe impose ses limites d’appel et ne garde pas les données dans le format dont on a besoin.
summary: Un pipeline qui collecte les données de marché de CoinGecko, les charge dans PostgreSQL sans doublon et les expose par une API.
features:
  - Collecte page par page, jusqu’à 5 000 actifs
  - Pause et nouvelle tentative lorsque la limite d’appels est atteinte
  - Chargement rejouable, qui met à jour au lieu de dupliquer
  - Consultation par identifiant ou par fourchette de prix
tech: [Python, pandas, PostgreSQL, SQLAlchemy, Alembic, FastAPI]
cover: ../../assets/projets/coingecko-pipeline.webp
coverAlt: Schéma du pipeline, de l’API CoinGecko à PostgreSQL puis à une API FastAPI
github: https://github.com/Cedrichgl/coingecko
flow:
  - { title: API CoinGecko, detail: 'Pages de 250 actifs' }
  - { title: Collecte, detail: 'Pauses et nouvelles tentatives' }
  - { title: Préparation, detail: 'Sélection et dédoublonnage' }
  - { title: PostgreSQL, detail: 'Insertion ou mise à jour' }
  - { title: API FastAPI, detail: 'Lecture et filtres' }
architecture: "Trois étapes séparées : la collecte avec requests, la préparation avec pandas et le chargement avec SQLAlchemy. Le chargement utilise l’instruction « insérer ou mettre à jour » de PostgreSQL. Une API FastAPI lit ensuite la base sans dépendre du service d’origine."
validated:
  - Le pipeline peut être relancé sans créer de doublon
  - La collecte s’arrête proprement après plusieurs refus consécutifs de l’API
  - En cas d’erreur, le chargement est annulé et la base reste cohérente
  - Code source public, consultable sur GitHub
lessons:
  - title: Un pipeline doit pouvoir être rejoué
    text: Une exécution interrompue est une certitude, pas une hypothèse. Le chargement par insertion ou mise à jour permet de relancer sans se demander où l’on s’était arrêté.
  - title: Respecter la source
    text: Espacer les appels et réagir aux refus évite d’être bloqué. C’est aussi ce qui distingue un script ponctuel d’un traitement planifiable.
service: { href: /data-engineer-freelance-paris/, label: Développement de Data Pipelines, value: data-pipeline }
related: [analytics-sp500-dbt-snowflake, saas-ready-backend]
---

## Présentation du projet

Ce projet couvre un pipeline de bout en bout sur un cas simple : récupérer des données publiques, les stocker proprement et les rendre accessibles à d’autres outils.

## Problématique initiale

Interroger directement une API externe à chaque besoin rend une application dépendante de sa disponibilité, de ses quotas et de son format. Il devient impossible de croiser ces données avec les siennes.

## Objectif recherché

Disposer d’une copie locale structurée, actualisable à la demande, et consultable par une interface stable.

## Solution développée

Le script parcourt les pages de l’API, patiente lorsque la limite d’appels est atteinte et s’arrête après cinq refus consécutifs. Les données sont réduites aux colonnes utiles, dédoublonnées, puis enregistrées. L’API donne accès à la liste, à un actif précis ou à une fourchette de prix.
