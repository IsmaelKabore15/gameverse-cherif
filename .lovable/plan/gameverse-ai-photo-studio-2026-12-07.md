# GAMEVERSE AI PHOTO STUDIO

## Analyse de l’existant
- La boutique est en HTML/CSS/JS et utilise un espace propriétaire unique réservé aux deux adresses autorisées. Les droits de modification sont déjà vérifiés par Lovable Cloud.
- Le formulaire actuel importe une seule photo et enregistre son lien dans le produit. Les images sont conservées dans un espace privé existant avec liens durables.
- Le studio s’ajoutera au tableau de bord et au formulaire produit, sans remplacer la connexion, les produits, les commandes ni le design du site.

## Solution retenue
Utiliser **BG0 / BiRefNet**, qui calcule un masque de détourage directement sur l’appareil. Le résultat est composé à partir de la photo originale : aucun produit n’est généré et aucun logo, bouton ou accessoire n’est inventé.

Les notices de BG0 indiquent une licence Apache-2.0 pour la bibliothèque et MIT pour les deux modèles utilisés, compatibles avec l’usage commercial. Ces notices seront conservées dans le projet.

**Aucune API payante ni abonnement de traitement n’est prévu.** Le premier usage télécharge un modèle ; il peut être lent et consommer des données mobiles. Le temps et la qualité dépendront de l’appareil et de la photo. Les coûts et limites du stockage existant continuent de s’appliquer.

## Ce qui sera ajouté
1. Un onglet **GAMEVERSE AI PHOTO STUDIO**, réservé aux propriétaires, et un accès depuis la photo du formulaire produit.
2. Import JPG/JPEG, PNG et WEBP, glisser-déposer, remplacement et validation du fichier : maximum 5 Mo et contrôle des dimensions pour éviter de saturer l’appareil.
3. Traitement réel au clic, progression liée aux opérations, blocage des doubles demandes, annulation et erreurs explicites. Aucun succès simulé.
4. Fond blanc uniforme, centrage proportionnel et export optimisé. Pas de correction de couleur ou de reconstruction des détails. Une ombre douce facultative pourra être ajoutée hors du produit.
5. Comparaison original/résultat, téléchargement, nouveau traitement, validation du résultat ou conservation de l’original.
6. Enregistrement de la photo choisie par le formulaire actuel. L’original et le résultat resteront séparés et disponibles ; une action permettra de restaurer l’original même après enregistrement.

## Protection de la fidélité
Le détourage peut manquer un câble fin ou retirer un détail : aucune technologie de segmentation ne peut garantir un résultat parfait sur toutes les photos. Une comparaison et une validation explicite seront donc obligatoires avant d’utiliser le résultat ; l’original restera toujours proposé. Un résultat vide ou manifestement anormal sera refusé, sans publication automatique.

## Vérifications
- Tester avec trois photographies réelles : manette PS5 sur fond encombré, console PS5 et casque avec arceau/câble.
- Examiner les contours, les couleurs et les inscriptions ; vérifier que le fond est blanc et les proportions conservées.
- Vérifier le téléchargement, puis enregistrer un produit de test et lire sa photo depuis la boutique ; restaurer l’original et vérifier à nouveau.
- Contrôler l’accès propriétaire et le refus des visiteurs, ainsi que les erreurs de fichier et doubles soumissions.
- Vérifier ordinateur et téléphone, puis les chemins et le chargement des modèles pour Vercel. La compatibilité sur le site Vercel lui-même ne sera déclarée vérifiée que si une adresse déployée est disponible.
- Signaler précisément les essais non réalisables, sans les présenter comme réussis.

## Détails techniques
- Charger BG0 à la demande depuis un module navigateur uniquement ; ne pas le charger dans le rendu serveur ni sur les pages clients.
- Utiliser les modèles épinglés et les mécanismes de repli de BG0 ; contrôler la disponibilité des ressources et afficher une erreur exploitable si l’appareil ne peut pas traiter l’image.
- Garder le stockage privé `product-images`, sans écrasement des fichiers. Ajouter uniquement les références nécessaires aux versions originale/optimisée des produits, avec les protections propriétaire existantes ; aucune modification des prix ni des images existantes.
- Préserver tous les champs du formulaire et relier le studio à sa sélection d’image. Ajouter des tests ciblés pour les règles de fichiers et de conservation des versions.

## Livraison
Présenter les fonctions réellement testées, les technologies, les limitations et les éventuels coûts du stockage. Ne pas annoncer une qualité universelle ou une rapidité garantie sur les téléphones modestes.