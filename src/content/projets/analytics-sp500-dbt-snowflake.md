---
name: Analytics S&P 500
headline: Modéliser le trafic web du S&P 500 avec dbt et Snowflake
seoTitle: 'Étude de cas : modélisation dbt et Snowflake du S&P 500'
seoDescription: "De la table brute aux tables d’analyse : couches staging et marts, tests de qualité et documentation d’un projet dbt sur l’entrepôt Snowflake."
order: 5
categories: [data]
problem: Une table brute, aux types incertains, ne peut pas alimenter directement une analyse ou un tableau de bord.
summary: Un projet dbt qui nettoie les données de trafic web des entreprises du S&P 500 dans Snowflake et produit trois tables prêtes à l’analyse.
features:
  - Couche de staging qui renomme et convertit chaque colonne
  - Trafic agrégé par entreprise et par pays
  - Comparaison entre ordinateur et mobile, avec parts en pourcentage
  - Évolution du trafic dans le temps
  - Tests de présence et d’unicité, documentation des modèles
tech: [Snowflake, dbt, SQL]
cover: ../../assets/projets/dbt-sp500.webp
coverAlt: Schéma de lignage dbt, de la source brute SP_500 aux trois tables d’analyse
github: https://github.com/Cedrichgl/dbt_sp500
flow:
  - { title: Source brute, detail: 'Table SP_500 dans Snowflake' }
  - { title: Staging, detail: 'Noms, types et dates normalisés' }
  - { title: Tests, detail: 'Valeurs manquantes et doublons' }
  - { title: Marts, detail: 'Trois tables orientées analyse' }
  - { title: Exploitation, detail: 'Tableau de bord ou requête SQL' }
architecture: "Les données restent dans Snowflake du début à la fin : dbt n’y exécute que des transformations SQL. La couche de staging constitue l’unique point d’entrée vers la source. Les trois tables finales en dépendent toutes, ce qui garantit les mêmes définitions partout."
validated:
  - Quatre modèles dbt, un de staging et trois de restitution
  - Tests déclarés sur les colonnes clés de chaque modèle
  - Description des modèles et des colonnes versionnée avec le code
  - Code source public, consultable sur GitHub
lessons:
  - title: Une seule porte d’entrée vers la source
    text: Si un nom de colonne change en amont, une seule requête est à corriger. Les tables finales n’ont pas besoin de le savoir.
  - title: Un test exprime une hypothèse
    text: Déclarer qu’un symbole boursier est unique par table oblige à préciser ce que représente une ligne. C’est souvent là que se cachent les erreurs d’agrégation.
service: { href: /data-engineer-freelance-paris/, label: Prestations de Data Engineering, value: data-pipeline }
related: [pipeline-crypto-coingecko]
---

## Présentation du projet

Ce projet applique une démarche ELT classique : les données sont déjà chargées dans l’entrepôt, puis transformées sur place par des requêtes SQL versionnées et testées.

## Problématique initiale

Le jeu de données d’origine réunit visites, taux de rebond, durée et pages vues, sur ordinateur et sur mobile. Sans préparation, chaque analyse doit refaire les mêmes conversions, avec le risque d’obtenir des chiffres différents selon la requête.

## Objectif recherché

Fournir des tables directement exploitables pour répondre à trois questions : quelles entreprises attirent le plus de trafic, sur quel type d’appareil, et comment ce trafic évolue.

## Solution développée

Un modèle de staging fixe les noms et les types. Trois tables d’analyse en découlent, une par question. Les divisions par zéro sont neutralisées dans le calcul des parts, et des tests vérifient les colonnes dont dépend le reste.
