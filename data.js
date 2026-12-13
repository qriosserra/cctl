/*
 * Banque de questions.
 *
 * Chaque question :
 *   text      énoncé
 *   options   propositions, dans l’ordre du sujet (A, B, C…)
 *   answer    indices (à partir de 0) des bonnes réponses
 *   multiple  true si le sujet annonçait « réponses multiples »
 *   note      « Commentaire de correction » du sujet, s’il y en avait un
 *
 * Les textes reprennent les sujets corrigés (CCTL 2025, FISA INFO), y compris
 * les options dupliquées signalées par les correcteurs.
 *
 * Pour ajouter un sujet : ajouter un objet dans `quizzes`, puis lancer
 * `node scripts/check.js` pour valider le format.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QCM_DATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var DUP = 'La réponse attendue n’étant pas la réponse dupliquée. La question est maintenue.';

  return {
    quizzes: [
      {
        id: 'securite',
        prefix: 'sec',
        title: 'Sécurité du S.I.',
        source: 'CCTL 2025 · FISA INFO',
        questions: [
          {
            text: 'Dans une architecture DMZ, quel élément garantit l’isolation logique entre DMZ et LAN interne ?',
            options: [
              'Un filtrage inter-segment basé sur une zone d’inspection dédiée',
              'Le NAT source sur le routeur',
              'Le DHCP relay',
              'La présence d’un proxy web',
              'Un routeur statique entre zones'
            ],
            answer: [0]
          },
          {
            text: 'Le mode IPSec le plus adapté pour un VPN site-à-site sécurisé est',
            options: ['Transport', 'Tunnel', 'Opportuniste', 'Stateless', 'NAT-Passive'],
            answer: [1]
          },
          {
            text: 'Dans une négociation IKEv2, la phase la plus critique pour éviter un downgrade attack est :',
            options: [
              'L’échange des clés publiques',
              'La sélection des suites cryptographiques',
              'La vérification du MTU',
              'Le hachage des messages EAP',
              'La configuration du DHCP'
            ],
            answer: [1]
          },
          {
            text: 'Quel mécanisme protège une PKI contre la réutilisation de certificats compromis',
            options: ['CRL ou OCSP', 'Diffie-Hellman', 'AES-GCM', 'HMAC', 'SHA-1 fallback'],
            answer: [0]
          },
          {
            text: 'Dans AD, un ticket Kerberos TGT est compromis. Quel service devient immédiatement vulnérable ?',
            options: [
              'Tout service utilisant Kerberos SSO',
              'LDAP Signing',
              'Sysvol DFSR',
              'WMI RPC',
              'DNS SEC'
            ],
            answer: [0]
          },
          {
            text: 'La technologie de tunnelisation la plus vulnérable aux attaques de spoofing interne est :',
            options: ['GRE', 'IPSec', 'WireGuard', 'TLS 1.3', 'TLS 1.3'],
            answer: [0],
            note: DUP
          },
          {
            text: 'Quel indicateur montre une attaque Pass-the-Ticket plutôt qu’un simple échec Kerberos ?',
            options: [
              'Présence de tickets valides pour des comptes non authentifiés',
              'Expiration du mot de passe utilisateur',
              'Désactivation du compte administrateur',
              'Augmentation du temps d’accès réseau',
              'Erreurs DNS sporadiques'
            ],
            answer: [0]
          },
          {
            text: 'Le rôle de la CA Racine dans une PKI interne est principalement',
            options: [
              'Gérer les certificats utilisateurs',
              'Gérer les certificats utilisateurs',
              'Signer la CA subordonnée',
              'Stocker les secrets Kerbero',
              'Chiffrer les flux SMB'
            ],
            answer: [2],
            note: DUP
          },
          {
            text: 'Quel protocole garantit l’intégrité d’un message sans nécessairement chiffrer le contenu',
            options: ['HMAC', 'AES-CBC', 'RSA', 'SHA-256 seul', 'ECC-P521'],
            answer: [0]
          },
          {
            text: 'L’élément majeur qui invalide un PRA est',
            options: [
              'Le manque de VLAN dédiés',
              'L’absence d’un serveur DHCP secondaire',
              'Un DNS interne non redondé',
              'L’absence de tests réguliers de restauration',
              'Un DNS interne non redondé'
            ],
            answer: [3],
            note: DUP
          },
          {
            text: 'Pour garantir la disponibilité métier dans un PCA, la technologie clé est',
            options: [
              'La réplication synchrone',
              'Le RAID 0',
              'La désactivation du pare-feu interne',
              'Le FSRM',
              'L’automatisation PowerShell'
            ],
            answer: [0]
          },
          {
            text: 'Le meilleur moyen de sécuriser les comptes à privilèges dans AD est',
            options: [
              'L’usage d’un VLAN dédié',
              'Le remplacement du DNS interne',
              'La désactivation du SMB',
              'Le changement quotidien du mot de passe',
              'L’isolation via un bastion PAM'
            ],
            answer: [4]
          },
          {
            text: 'Dans un audit SI, quel indicateur révèle une faille d’authentification multi-facteur',
            options: [
              'Un accès MFA depuis une localisation impossible',
              'Un changement de mot de passe récent',
              'Une hausse des flux LDAP',
              'Des synchronisations ADConnect répétées',
              'Une augmentation des permissions locales'
            ],
            answer: [0]
          },
          {
            text: 'Quel élément doit absolument figurer dans une politique de sauvegarde métier ?',
            options: [
              'Le RPO défini avec les équipes fonctionnelles',
              'Le nombre de contrôleurs de domaine',
              'Le niveau fonctionnel AD',
              'Le nombre de VLAN disponibles',
              'La quantité de stockage SAN'
            ],
            answer: [0]
          },
          {
            text: 'Dans une architecture Zero Trust, quel mécanisme est indispensable',
            options: [
              'Le routage statique',
              'L’authentification systématique par identité',
              'Le proxy transparent',
              'Le partitionnement des VLAN',
              'L’usage systématique de SNMPv3'
            ],
            answer: [1]
          },
          {
            text: 'Quelle technique permet de limiter la propagation latérale en cas de compromission',
            options: [
              'Le NAT dynamique',
              'Le clustering DNS',
              'La micro-segmentation réseau',
              'L’augmentation du MTU',
              'La synchronisation horaire multiple'
            ],
            answer: [2]
          },
          {
            text: 'Quelle est la cause la plus courante d’une compromission PKI interne',
            options: [
              'L’accès non sécurisé à la clé privée de la CA',
              'Le nombre de certificats utilisateurs',
              'L’absence de cluster AD',
              'La présence d’un VLAN invité',
              'La fragmentation réseau'
            ],
            answer: [0]
          },
          {
            text: 'Une solution SSL offloading est principalement utilisée pour',
            options: [
              'Signer automatiquement les certificats internes',
              'Décharger le chiffrement TLS des serveurs applicatifs',
              'Accélérer la réplication AD',
              'Filtrer les flux SMB',
              'Automatiser les PRA'
            ],
            answer: [1]
          },
          {
            text: 'Le meilleur indicateur d’un firewall mal segmenté est',
            options: [
              'Une faible latence',
              'Un DNS lent',
              'Des certificats expirés',
              'La possibilité de pivoter facilement entre sous-réseaux',
              'Une absence de logs'
            ],
            answer: [3]
          },
          {
            text: 'Quelle action doit précéder toute réorganisation de sécurité S.I.',
            options: [
              'Changer les clés RSA',
              'Réaliser une analyse des risques et des dépendances',
              'Mettre à jour les firmwares',
              'Séparer les VLAN métropolitains',
              'Ajouter un bastion PAM'
            ],
            answer: [1]
          }
        ]
      },

      {
        id: 'administration',
        prefix: 'adm',
        title: 'Administration du S.I. & Interactions Systèmes',
        source: 'CCTL 2025 · FISA INFO',
        questions: [
          {
            text: 'Une bonne CMDB doit permettre de :',
            multiple: true,
            options: [
              'Identifier les impacts en cas d’incident',
              'Déduire les dépendances',
              'Proposer une matrice de criticité',
              'Délivrer les certificats',
              'Superviser SNMP'
            ],
            answer: [0, 1]
          },
          {
            text: 'Parmi les protocoles de supervision, SNMP se distingue par :',
            options: [
              'Son support multicast uniquement',
              'L’utilisation de MIB/OID pour interroger des objets managés sur les équipements réseau',
              'Son chiffrement natif des données',
              'La gestion exclusive des logs applicatifs'
            ],
            answer: [1]
          },
          {
            text: 'Quel rôle FSMO gère les changements de noms d’objets dans Active Directory ?',
            options: ['Domain Naming Master', 'Infrastructure Master', 'PDC Emulator', 'RID Master'],
            answer: [0]
          },
          {
            text: 'L’inventaire des composants du SI permet de :',
            options: [
              'Chiffrer les données sensibles',
              'Générer des rapports financiers uniquement',
              'Lister exhaustivement matériels, logiciels et services pour une gestion proactive',
              'Bloquer les accès non autorisés',
              'Supprimer les anciens logs'
            ],
            answer: [2]
          },
          {
            text: 'Un script PowerShell interagissant avec Active Directory permet typiquement de :',
            options: [
              'Compiler des binaires exécutables',
              'Redémarrer des machines virtuelles Linux',
              'Analyser le trafic réseau en temps réel',
              'Automatiser la création/suppression d’utilisateurs et groupes en masse'
            ],
            answer: [3]
          },
          {
            text: 'Pour assurer la confidentialité d’un système, on peut utiliser :',
            multiple: true,
            options: ['Chiffrement AES-256', 'VPN IPsec', 'HTTPS/TLS', 'Pare-feu seul', 'SSH pour administration'],
            answer: [0, 1, 2, 4]
          },
          {
            text: 'Parmi les technologies de tunnelisation, GRE se distingue par :',
            options: [
              'Support multicast sans chiffrement',
              'Chiffrement obligatoire',
              'Routage dynamique automatique',
              'Authentification intégrée'
            ],
            answer: [0]
          },
          {
            text: 'Un certificat numérique contient :',
            options: [
              'Uniquement la clé publique',
              'La clé privée chiffrée',
              'Clé publique + identité + période validité + signature CA',
              'Le hash du certificat'
            ],
            answer: [2]
          },
          {
            text: 'Établir une cartographie du SI vise à :',
            options: [
              'Configurer des pare-feu',
              'Représenter visuellement les flux et dépendances entre composants',
              'Installer de nouveaux serveurs physiques',
              'Optimiser la bande passante réseau'
            ],
            answer: [1]
          },
          {
            text: 'Proposez une politique de sauvegarde adaptée aux besoins métiers d’une PME critique :',
            options: [
              'Sauvegarder une fois par an uniquement',
              'Ne faire que des sauvegardes manuelles',
              'Sauvegarder uniquement les bases de données',
              'Implémenter une stratégie 3-2-1 avec RPO/RTO adapté'
            ],
            answer: [3]
          },
          {
            text: 'Différenciez les types de sauvegarde (complète, incrémentale, différentielle) :',
            options: [
              'Il n’existe qu’un seul type',
              'Complète : tous les fichiers ; Incrémentale : depuis dernière ; Différentielle : depuis complète',
              'Tous les types sont identiques',
              'Seule la complète est utile'
            ],
            answer: [1]
          },
          {
            text: 'Quel est l’intérêt d’externaliser certaines sauvegardes en cloud ?',
            options: [
              'Aucun intérêt',
              'Éliminer tous les serveurs internes',
              'Augmenter la latence',
              'Résilience accrue, réduction risques locaux, conformité RTO/RPO'
            ],
            answer: [3]
          },
          {
            text: 'Lors de la réorganisation de la sécurité d’une infrastructure, par où commencer ?',
            options: [
              'Audit sécurité, analyse risques, stratégie, implémentation progressive',
              'Remplacer immédiatement tout le matériel',
              'Désactiver tous les accès d’abord',
              'Ignorer les processus existants'
            ],
            answer: [0]
          },
          {
            text: 'Quel est l’intérêt d’une CMDB en entreprise au regard de la supervision ?',
            options: [
              'La CMDB n’a aucun rapport',
              'Elle ralentit la supervision',
              'Centralise configurations, supervision alignée réalité, diagnostic incidents',
              'Elle remplace tous les outils de monitoring'
            ],
            answer: [2]
          },
          {
            text: 'Comment organiser l’arborescence Active Directory selon bonnes pratiques ?',
            options: [
              'Par initiale du nom',
              'Structure géographique + fonctionnelle avec droits granulaires',
              'Une OU par utilisateur',
              'Tous les utilisateurs dans Users'
            ],
            answer: [1]
          },
          {
            text: 'Différenciez les rôles FSMO (Flexible Single Master Operations) :',
            options: [
              'Il n’existe qu’un seul rôle',
              'Tous les DC ont tous les rôles',
              'Schéma, Nommage, Infrastructure, RID Master et PDC Emulator ont chacun un rôle spécifique',
              'Concernent uniquement les sauvegardes'
            ],
            answer: [2]
          },
          {
            text: 'Les scripts PowerShell sont particulièrement utiles pour :',
            multiple: true,
            options: [
              'Gestion Active Directory',
              'Compilation C++',
              'Automatisation déploiements',
              'Surveillance systèmes',
              'Sauvegarde automatisée'
            ],
            answer: [0, 2, 3, 4]
          },
          {
            text: 'Quel est l’impact le plus direct d’un mauvais placement des contrôleurs de domaine (DC) ?',
            options: [
              'Latence d’authentification et réplication lente',
              'Perte de connectivité internet',
              'Échec des sauvegardes',
              'Perte de virtualisation'
            ],
            answer: [0]
          },
          {
            text: 'Dans la virtualisation, un hyperviseur de type 1 se caractérise par :',
            options: [
              'Installation sur OS hôte',
              'Installation sur OS hôte',
              'Exécution directe sur matériel bare-metal',
              'Uniquement pour desktops'
            ],
            answer: [2],
            note: 'La réponse dupliquée n’est pas la réponse attendue. La question est maintenue.'
          },
          {
            text: 'La conteneurisation diffère de la virtualisation par :',
            options: [
              'Partage du même noyau OS et isolation au niveau applicatif',
              'Hyperviseur obligatoire',
              'Isolation complète hardware',
              'Aucune différence'
            ],
            answer: [0]
          },
          {
            text: 'Dans un script PowerShell gérant Active Directory, quelle bonne pratique améliore la traçabilité et la sécurité ?',
            options: [
              'Mettre le mot de passe en clair dans le script',
              'Désactiver les logs pour aller plus vite',
              'Utiliser des comptes de service avec droits minimaux et journaliser les actions',
              'Lancer le script uniquement en mode interactif'
            ],
            answer: [2]
          },
          {
            text: 'Quel avantage apporte la conteneurisation pour le déploiement d’applications microservices ?',
            options: [
              'Obligation d’avoir un hyperviseur matériel dédié',
              'Couplage fort entre application et système d’exploitation',
              'Scalabilité fine et isolation par service avec démarrage très rapide',
              'Impossibilité de faire du rolling update'
            ],
            answer: [2]
          },
          {
            text: 'Quels sont les principaux types de connexions VPN utilisés en entreprise ?',
            options: [
              'VPN de niveau 2 uniquement',
              'VPN site-à-site, VPN d’accès distant et VPN SSL',
              'VPN Wi-Fi et VPN Bluetooth',
              'VPN HTTP et VPN FTP'
            ],
            answer: [1]
          },
          {
            text: 'Quelle différence principale peut-on faire entre une ACL et une règle de filtrage sur un pare-feu ?',
            options: [
              'Une ACL ne peut être utilisée que sur les postes clients',
              'Une ACL ne sert qu’au routage dynamique',
              'Une ACL décrit des conditions d’autorisation/refus, tandis que la règle de filtrage définit le comportement effectif du pare-feu',
              'Les règles de filtrage ne peuvent pas utiliser d’ACL'
            ],
            answer: [2]
          },
          {
            text: 'Comment positionner correctement un pare-feu par rapport aux notions d’IDS et d’IPS ?',
            options: [
              'Un pare-feu est toujours un IDS',
              'Un pare-feu n’a aucun lien avec IDS ou IPS',
              'Un pare-feu peut intégrer des fonctions IDS/IPS dans les solutions de nouvelle génération (NGFW)',
              'Un pare-feu est toujours un IPS'
            ],
            answer: [2]
          },
          {
            text: 'Dans le cadre des interactions entre systèmes, quel est l’avantage d’une supervision capable de corréler plusieurs sources (serveurs, applications, réseau) ?',
            options: [
              'Supprimer le besoin de support utilisateur',
              'Identifier plus rapidement l’origine réelle d’un incident impactant plusieurs composants',
              'Augmenter le nombre d’alarmes inutiles',
              'Éliminer la nécessité de sauvegardes'
            ],
            answer: [1]
          },
          {
            text: 'Dans une architecture SI complexe, quel indicateur permet le mieux de relier un incident technique à un impact métier mesurable ?',
            options: [
              'Le nombre de paquets perdus sur un lien WAN',
              'Le taux d’occupation CPU du serveur AD',
              'Le temps d’indisponibilité d’un service applicatif critique (ex : ERP)',
              'Le nombre de tickets ouverts'
            ],
            answer: [2]
          },
          {
            text: 'Quel avantage apporte l’intégration de l’outil de supervision avec l’annuaire du SI (AD/LDAP) pour l’administration ?',
            options: [
              'Permettre aux utilisateurs de modifier eux-mêmes les sondes',
              'Supprimer la nécessité d’un compte administrateur',
              'Désactiver les journaux d’audit',
              'Gérer les droits d’accès à la supervision par groupes, tracer qui accède à quoi et relier les incidents à des équipes responsables'
            ],
            answer: [3]
          },
          {
            text: 'Dans une architecture avec Internet, une DMZ et un réseau interne, où doit-on placer un serveur web accessible depuis l’extérieur pour protéger le réseau interne ?',
            options: [
              'Directement dans le réseau interne',
              'Dans la DMZ, entre Internet et le réseau interne',
              'Sur le même réseau que les postes utilisateurs',
              'Sur le routeur d’accès Internet'
            ],
            answer: [1],
            note: 'La réponse dupliquée n’est pas la réponse attendue. La question est maintenue.'
          },
          {
            text: 'Quel est l’intérêt principal d’un CMDB en entreprise pour la supervision ?',
            options: [
              'Stocker des sauvegardes complètes',
              'Gérer les utilisateurs finaux',
              'Automatiser les mises à jour logicielles',
              'Centraliser les relations entre actifs CI pour accélérer le diagnostic d’incidents'
            ],
            answer: [3]
          }
        ]
      }
    ]
  };
});
