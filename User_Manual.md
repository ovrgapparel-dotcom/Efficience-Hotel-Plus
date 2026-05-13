# Manuel de l'Utilisateur - Efficience Hotel Plus v3.0 (Enterprise Cloud)

Bienvenue dans **Efficience Hotel Plus**, votre plateforme d'intelligence exécutive multi-propriétés. Cette version v3.0 Cloud intègre une architecture multi-tenant (Supabase), une sécurité centralisée, et le moteur d'intelligence artificielle Executive Intelligence.

---

## 0. Accès & Sécurité

L'accès au système est protégé par un processus en deux étapes :

1. **Connexion Cloud** : Authentification par Email & Mot de passe via Supabase.
2. **Sélecteur de Service** : Basculez entre les rôles (Propriétaire, Admin, Réception, etc.) via un code PIN sécurisé.
   - **Gestion des PINs** : Les administrateurs peuvent modifier les codes d'accès depuis le Dashboard > `Gestion Sécurité & PINs`.
   - **Verrouillage** : Bouton `Verrouiller (PIN)` pour sécuriser instantanément la session.

---

## 1. Dashboard Principal

Le **Dashboard (Tableau de bord)** est votre tour de contrôle.

- **KPIs** : Taux d'occupation, revenu global, rentabilité brute, EBITDA et efficience du personnel.
- **Intelligence SAP (AIEngine)** : Diagnostic complet de l'hôtel corrélant les données entre départements :
  - Décalages réservations / nettoyages.
  - Prévisions de rupture de stock de fournitures.
  - Surcharges de travail de l'équipe d'entretien.
  - Efficience salariale par rapport au chiffre d'affaires.
  - Rendement revenu par heure de nettoyage.

---

## 2. Service Réception (Hôtel)

Cet espace vous permet de suivre l'occupation journalière.

- **Enregistrement de Nuitée** : Saisissez la chambre, le client et le prix.
- **Lien Automatisé** : Valider une nuitée déclenche **immédiatement** :
  1. Une tâche de nettoyage dans le calendrier de l'Entretien.
  2. Une déduction automatique des produits d'entretien dans les stocks.
  3. Une mise à jour du planning de rotation.
- **📥 Télécharger Rapport** : Rapport PDF filtrable par période.

---

## 3. Service Bar (Restaurant & POS)

L'interface de vente et restauration (POS).

- **Enregistrer une vente** : Sélectionnez la catégorie (`Bar`, `Cocktails`, `Cuisine`), choisissez le produit, saisissez la quantité.
- **Intégration d'Inventaire** : La vente déduit **automatiquement** le stock des consommables.

---

## 4. Service Entretien

- **Calendrier de Rotation** : Visualisez les tâches par date avec barres de progression.
- **Allocation Fournitures** : Consommation en temps réel et prévisions à J+7.
- **Validation** : Une fois la chambre propre, validez la tâche pour libérer le statut.
- **📥 Télécharger Rapport** : Rapport PDF filtrable par période.

---

## 5. Gestion RH (Ressources Humaines)

- **Assigner une Garde** : Enregistrez le personnel, sa fonction et **son shift (Jour ou Nuit)**.
- **Calculs Temps Réel** : Les heures prestées doivent couvrir les heures nécessaires agrégées par l'Hôtel et la Cuisine.
- **Alertes de Couverture** : Notifications si un poste n'est pas couvert de nuit.
- **📥 Télécharger Rapport** : Rapport PDF filtrable par période.

---

## 6. Stock & Amortissements

- **Bar & Consommables** : Stock, volume vendu, restant. Alerte `⚠️ Stock Bas` sous 20%.
- **Bon de Commande (PDF)** : Génération automatique pour articles en rupture.
- **📥 Télécharger Rapport** : Rapport PDF filtrable par période.

---

## 7. Comptabilité (Finance)

- Saisie des revenus annexes et dépenses opérationnelles.
- **Exporter Bilan Comptable (CSV)** : Export complet du registre comptable.
- **📥 Télécharger Rapport** : Rapport PDF filtrable par période.

---

## 8. Rapports Téléchargeables (Nouveau v2.1)

Chaque section dispose d'un panneau **« Télécharger Rapport »** offrant :

- **Filtrage par période** : Jour, Semaine, Mois, ou Historique Complet.
- **Moteur de Rapports Avancés** : Génération de PDF haute fidélité avec graphiques `Chart.js`, KPIs consolidés et projections financières.
- **Branding Officiel** : Tous les rapports incluent le logo certifié 1-2-3-4-5 étoiles d'Efficience Hotel Plus.
- **Partage Cloud** : Partage natif via iOS/Android ou impression directe via le protocole thermique.

---

---

*Efficience Hotel Plus v3.0 — Propulsé par OVRG Apparel & Intelligence — 2026*
