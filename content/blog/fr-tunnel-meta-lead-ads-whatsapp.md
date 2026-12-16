---
title: "Comment j'ai construit un tunnel de prise de rendez-vous avec Meta Lead Ads et WhatsApp"
slug: tunnel-meta-lead-ads-whatsapp
lang: fr
translation: blog/whatsapp-lead-to-meeting-funnel
description: "L'automatisation WhatsApp en 27 étapes qui a fait passer la conversion d'une agence d'études à l'étranger de 2 % à 5 %, tout en maîtrisant les coûts."
date: 2026-12-14
order: 6
author: Mohamed Elhayyany
tags: [automatisation, API WhatsApp, Meta Lead Ads, génération de leads, Maroc]
related: /fr/work/welblane-funnel/
---

# Comment j'ai construit un tunnel de prise de rendez-vous avec Meta Lead Ads et WhatsApp

Wel'blane est une agence d'études à l'étranger qui accompagne des étudiants marocains et leurs parents. Elle recevait des leads grâce à ses publicités Meta, mais trop peu devenaient clients : environ **2 %**.

Les publicités faisaient leur travail : les gens remplissaient le formulaire. Il fallait donc regarder tout ce qui se passait ensuite. En combien de temps un lead reçoit-il une réponse ? Ses informations sont-elles correctes ? Combien d'étapes séparent le formulaire d'une vraie conversation ?

L'objectif fixé avec la direction était de 5 %. Voici le système qui l'a atteint.

## L'idée : répondre tant que l'intérêt est là

Quelqu'un qui vient de remplir un formulaire est au sommet de son intérêt. Chaque heure qui passe le refroidit un peu. La première règle était donc simple : le lead doit recevoir un message WhatsApp presque immédiatement, avec ses propres informations et une étape suivante facile.

WhatsApp s'imposait. Au Maroc, c'est là que les gens répondent.

## Le parcours, étape par étape

L'automatisation tourne dans le CRM eGrow et compte 27 étapes. Concrètement :

1. **Le lead remplit le formulaire Facebook ou Instagram.**
2. **Le CRM récupère ses réponses** et crée le contact, ou le met à jour s'il existe déjà, pour éviter les doublons.
3. **Il reçoit un message WhatsApp qui reprend les informations saisies**, avec deux boutons :
   - **« المعلومات صحيحة »** (les informations sont correctes)
   - **« بغيت نصحح شي معلومة »** (je veux corriger une information)

Si les informations sont correctes :

4. On lui demande ses **disponibilités** pour une consultation.
5. Il reçoit **les instructions pour installer Zoom**, pour que le rendez-vous ne commence pas par dix minutes de problèmes techniques.
6. Le contact reçoit le tag **#meet_confirmed**.
7. Le parcours **attend 15 h le lendemain** et envoie un rappel.
8. Il **vérifie si le rendez-vous a lieu aujourd'hui.** Sinon, il attend un jour.
9. Il **attend 20 h 50** et envoie le lien de la réunion.

Si une information doit être corrigée :

4. Il reçoit un court message indiquant que l'équipe va le contacter.
5. Le contact reçoit le tag **#fix_info**, et l'équipe l'appelle personnellement.

S'il ne répond pas du tout dans les 2 heures :

4. Le parcours vérifie son statut.
5. S'il est toujours silencieux, il reçoit un rappel pour confirmer ses informations.

La branche « correction » compte plus qu'il n'y paraît. Les numéros erronés et les informations mal saisies font partie des façons discrètes de perdre des leads. Demander aux gens de confirmer leurs propres informations permet de repérer ces erreurs dès le premier message, plutôt qu'au moment d'un appel qui n'aboutit pas.

## Maîtriser les coûts WhatsApp

Sur l'API WhatsApp Business, ce sont les messages que vous initiez (les templates) qui sont payants. Mais quand une personne répond ou appuie sur un bouton, une fenêtre s'ouvre pendant laquelle vous pouvez envoyer des messages normaux.

Le parcours **alterne donc volontairement messages templates et messages normaux, étape par étape**. Chaque clic sur un bouton ouvre une fenêtre, et l'étape suivante l'utilise au lieu de payer un nouveau template. C'est devenu encore plus important après le changement de tarification WhatsApp de Meta en octobre 2026 : une longue suite de templates coûte vite cher, alors qu'un parcours construit autour des réponses du client reste économique.

## Les détails qui ont fait la différence

- **Les messages sont écrits en darija naturelle**, pas en arabe classique ni en français. Les gens répondent aux messages qui sonnent comme une vraie personne.
- **Les boutons font le travail.** Personne n'a besoin de taper quoi que ce soit pour avancer. Un clic pour confirmer, un clic pour demander de l'aide.
- **Les rappels partent à heure fixe.** Un rappel à une heure raisonnable le lendemain, puis le lien juste avant la réunion, plutôt que des messages qui arrivent à n'importe quel moment.
- **J'ai tout testé avec l'outil de test des Lead Ads de Meta avant de toucher un vrai lead.** Une automatisation cassée sur de vrais leads gâche exactement les personnes que vous avez payé pour atteindre.

## Le résultat

Le taux de conversion lead-client est passé de **2 % à 5 %**, atteignant l'objectif fixé avec la direction.

L'automatisation n'était qu'une partie d'un plan plus large que j'ai conçu et présenté à la direction de l'agence : un ciblage distinct pour les étudiants et pour les parents (ils n'ont ni les mêmes questions ni les mêmes inquiétudes), un pipeline CRM, un tableau de bord des KPI et une feuille de route à 30, 60 et 90 jours, de l'acquisition jusqu'au parrainage.

## À retenir

Si vos publicités apportent des leads mais pas de clients, regardez la première heure après le formulaire, pas les publicités. C'est là que se perd l'essentiel. Répondez vite, sur le canal que les gens utilisent vraiment, avec leurs propres informations et une seule étape suivante claire. Ensuite, faites en sorte que chaque étape leur demande le moins d'effort possible, et vous coûte le moins d'argent possible.

---

*Je construis ce type d'automatisation pour les entreprises qui vendent sur WhatsApp. Si vos leads refroidissent avant que quelqu'un ne les appelle, [parlons-en](/fr/contact/).*
