export const PRIVACY_POLICY_CONTENT = {
  en: {
    title: 'PRIVACY POLICY — KIDILIFE',
    lastUpdated: 'Last updated: December 2026',
    contactEmail: 'Contact@kidi.life',
    badges: ['GDPR (EU)', 'Swiss FADP / nLPD', 'COPPA (FTC 2026)', 'AWS Stockholm (eu-north-1)'],
    sections: [
      {
        heading: '1. Who We Are & Contact',
        body: [
          'KIDILIFE ("we", "our", or "us") provides an assistive communication, educational, and virtual-to-real learning application designed for non-verbal and neurodivergent children (aged 3–6 and older) with Autism Spectrum Disorder (ASD), Neurodevelopmental Disorders (NDD), motor disabilities, or developmental delays.',
          'For any privacy questions or to exercise your data protection rights, contact our Data Privacy Contact at: Contact@kidi.life.',
        ],
      },
      {
        heading: '2. Applicable Data Protection Laws (GDPR, Swiss FADP, and COPPA)',
        body: [
          'Because KIDILIFE is designed for young children and individuals with developmental vulnerabilities, we comply with the highest international standards:',
        ],
        bullets: [
          'The EU General Data Protection Regulation (GDPR);',
          'The Swiss Federal Act on Data Protection (FADP / nLPD);',
          "The U.S. Children's Online Privacy Protection Act (COPPA), including the FTC's amended rules effective April 22, 2026.",
        ],
      },
      {
        heading: '3. Adult-Managed Accounts (Parents & Educators) & Verifiable Parental Consent',
        body: ['KIDILIFE is designed to be set up and managed exclusively by adults:'],
        bullets: [
          "Parent Accounts: Parents or legal guardians manage their child's learning journey, settings, and rewards.",
          "Educator Accounts: Teachers, therapists, or specialized center staff may monitor and guide student progress only with prior authorization from the child's parent or legal guardian.",
          'Parental Controls: Access to settings, profile editing, and external sharing is protected by adult authentication and a Parent PIN Code. We do not knowingly collect personal data directly from a child without prior verifiable parental consent.',
        ],
      },
      {
        heading: '4. Data We Collect & Why We Collect It',
        body: [
          'In accordance with data minimization and Privacy by Design principles, we collect only what is strictly necessary to personalize learning and help children transfer skills from virtual activities to real-world daily life:',
        ],
        bullets: [
          'Adult Account Information: Email address, encrypted password, or Google Sign-In authentication token (for Parent or Educator login and consent verification).',
          'Child Profile Information: First name or nickname, age, gender (optional), learning goals, and accessibility preferences (such as OpenDyslexic font, Hypersensitivity Mode, Slow AI Mode, and synchronized subtitles).',
          'Profile Photos & Media Attachments: Optional child profile photos and media added by adults inside "Therapy Notes" or Augmentative and Alternative Communication (AAC) boards.',
          'Progress, Behavior & Adaptive AI Insights: Activity scores, attention duration, reported mood, behavioral/therapy notes, and adaptive learning insights (strengths, areas needing support, and preferred learning styles such as visual or voice guidance). These insights support educational and virtual-to-real practice and do not constitute a medical diagnosis.',
          'Real-World Rewards Data: Custom real-world reward titles (e.g., extra playtime, outings) and star/point balances created by parents to reinforce offline achievements.',
          'Technical Logs: Basic device diagnostics and crash reports strictly used to maintain app stability and security.',
        ],
      },
      {
        heading: '5. Printable PDF Reports & Sharing with Therapists',
        body: [
          'Adults may generate downloadable or printable weekly/progress PDF reports or use the "Share with Therapist" feature to review a child\'s progress and areas for practice. Exporting or sharing a PDF is strictly initiated by the authenticated parent or authorized educator. Once exported or shared outside the app, the adult is responsible for protecting the printed or transmitted file.',
        ],
      },
      {
        heading: '6. What We Never Do',
        body: [],
        bullets: [
          'We never display third-party behavioral or targeted advertising.',
          'We never sell, rent, or trade child or adult data to third parties or data brokers.',
          'We never collect precise GPS location data.',
          'We never allow children to publicly post content or chat with strangers.',
        ],
      },
      {
        heading: '7. Legal Bases for Processing (GDPR)',
        body: [],
        bullets: [
          'Explicit Parental Consent (Art. 6(1)(a) & Art. 9(2)(a) GDPR): For creating a child profile, storing photos/media, recording behavior/therapy notes, and generating personalized learning insights. Consent can be withdrawn at any time.',
          'Contractual Necessity (Art. 6(1)(b) GDPR): To create and manage Parent/Educator accounts and deliver app features.',
          'Legitimate Interest (Art. 6(1)(f) GDPR): Strictly limited to technical security, fraud prevention, and fixing app crashes.',
        ],
      },
      {
        heading: '8. Infrastructure, Hosting & Sub-Processors (Stockholm Server, AWS & Firebase)',
        body: [
          'We apply a written information security program with encryption in transit (TLS) and at rest, strict access controls, and vetted sub-processors bound by Data Processing Agreements (Art. 28 GDPR):',
        ],
        bullets: [
          'Primary Server & File Storage (AWS — Stockholm): Our core backend servers and file storage (including uploaded photos, media attachments, and generated PDF reports) are hosted on Amazon Web Services (AWS) in the eu-north-1 (Stockholm, Sweden) region within the European Economic Area (EEA).',
          'Authentication & Cloud Database Services (Google Firebase): We use Firebase for secure user authentication (including Google Sign-In), real-time database synchronization, and technical crash diagnostics, configured without advertising identifiers.',
        ],
      },
      {
        heading: '9. International Data Transfers',
        body: [
          'Your data is stored primarily on our servers in Stockholm (EEA). Where technical services (such as Google Firebase) involve processing under U.S.-headquartered providers, transfers are safeguarded by European data residency settings, the EU-U.S. and Swiss-U.S. Data Privacy Frameworks, or Standard Contractual Clauses (SCCs).',
        ],
      },
      {
        heading: '10. Data Retention & Deletion',
        body: [
          'We retain personal data only for as long as the account remains active or as needed to provide the service:',
        ],
        bullets: [
          'Parents and authorized educators can edit or delete child profiles, therapy notes, photos, and reports directly in the app at any time, or by emailing Contact@kidi.life.',
          'Upon account deletion, all associated personal data is permanently deleted from our active servers and storage buckets within 30 days (except where retention is required by law for billing records).',
        ],
      },
      {
        heading: '11. Your Rights (GDPR, Swiss FADP & COPPA)',
        body: ['Parents and legal guardians have the right to:'],
        bullets: [
          'Access and review all data collected about themselves or their child;',
          'Rectify inaccurate information;',
          'Erase ("Right to be forgotten") the account and all child data;',
          "Refuse further collection or processing of their child's data;",
          'Restrict or object to processing, and request data portability;',
          'Withdraw consent at any time without affecting prior lawful processing.',
        ],
        footer: 'To exercise any of these rights, contact Contact@kidi.life. We respond within one (1) month.',
      },
      {
        heading: '12. Right to Lodge a Complaint',
        body: ['You may lodge a complaint with your supervisory authority:'],
        bullets: [
          'France: CNIL (www.cnil.fr)',
          'Switzerland: Federal Data Protection and Information Commissioner — FDPIC / PFPDT (www.edoeb.admin.ch)',
          'EU/EEA: Your national Data Protection Authority.',
        ],
      },
      {
        heading: '13. Updates to This Policy',
        body: [
          "If we make material changes to how children's data is handled, we will notify account holders by email and request renewed verifiable parental consent before those changes take effect.",
        ],
      },
    ],
  },
  fr: {
    title: 'POLITIQUE DE CONFIDENTIALITÉ — KIDI.LIFE (KIDILIFE)',
    lastUpdated: 'Dernière mise à jour : Décembre 2026',
    contactEmail: 'Contact@kidi.life',
    badges: ['RGPD (UE)', 'nLPD (Suisse)', 'COPPA (FTC 2026)', 'AWS Stockholm (eu-north-1)'],
    sections: [
      {
        heading: '1. Responsable du traitement et contact',
        body: [
          "KIDILIFE (« nous », « notre ») édite une application d'aide à la communication, d'apprentissage éducatif et d'accompagnement du virtuel vers le réel, conçue pour les enfants non verbaux ou neuroatypiques (de 3 à 6 ans et plus) présentant un Trouble du Spectre de l'Autisme (TSA), un Trouble du Neurodéveloppement (TND), un handicap moteur ou un retard de développement.",
          'Pour toute question relative à la protection des données ou pour exercer vos droits, contactez notre référent protection des données à : Contact@kidi.life.',
        ],
      },
      {
        heading: '2. Cadre légal applicable (RGPD, nLPD suisse et COPPA)',
        body: [
          'Parce que KIDILIFE s’adresse à de jeunes enfants et à des personnes présentant une vulnérabilité neurodéveloppementale, nous appliquons les standards de protection les plus stricts, conformément :',
        ],
        bullets: [
          'Au Règlement Général sur la Protection des Données (RGPD — Union européenne) ;',
          'À la Loi fédérale sur la protection des données (nLPD — Suisse) ;',
          "À la loi américaine COPPA (Children's Online Privacy Protection Act), incluant les règles révisées de la FTC entrées en vigueur le 22 avril 2026.",
        ],
      },
      {
        heading: '3. Comptes gérés par des adultes (Parents & Éducateurs) et consentement parental vérifiable',
        body: ["L'application KIDILIFE est exclusivement configurée et administrée par des adultes :"],
        bullets: [
          "Comptes Parents : Les parents ou représentants légaux gèrent le parcours d'apprentissage, les paramètres et les récompenses de leur enfant.",
          "Comptes Éducateurs : Les enseignants, thérapeutes ou professionnels de centres spécialisés peuvent suivre la progression d'un élève/enfant uniquement avec l'autorisation préalable des parents ou représentants légaux.",
          "Contrôle parental : L'accès aux réglages, à la modification des profils et au partage externe est protégé par une authentification adulte et un Code PIN Parent.",
        ],
      },
      {
        heading: '4. Données collectées et finalités (Du virtuel au réel)',
        body: [
          "Conformément aux principes de minimisation et de protection dès la conception (Privacy by Design), nous collectons uniquement les données nécessaires pour personnaliser l'apprentissage et aider l'enfant à transposer ses acquis de l'écran vers la vie quotidienne :",
        ],
        bullets: [
          "Données du compte adulte : Adresse e-mail, mot de passe chiffré ou identifiant de connexion Google (pour l'authentification du Parent ou de l'Éducateur et la preuve du consentement).",
          "Profil de l'enfant : Prénom ou pseudonyme, âge, genre (facultatif), objectifs d'apprentissage et préférences d'accessibilité (police OpenDyslexic, mode hypersensibilité, mode IA lent, sous-titres synchronisés).",
          "Photos et médias joints : Photo de profil facultative de l'enfant et médias ajoutés par l'adulte dans les « Notes de suivi / thérapie » (Therapy Notes) ou les grilles de communication (CAA).",
          "Suivi de progression, comportement et analyses adaptatives (IA) : Scores aux activités, temps d'attention, humeur déclarée, notes comportementales et recommandations pédagogiques adaptatives.",
          'Récompenses dans la vie réelle : Intitulés des récompenses hors écran créées par les parents et solde d’étoiles/points.',
          "Données techniques : Journaux techniques et rapports d'erreurs strictement nécessaires à la sécurité et à la stabilité de l'application.",
        ],
      },
      {
        heading: '5. Rapports PDF imprimables et partage avec un thérapeute',
        body: [
          "Les adultes peuvent générer des rapports hebdomadaires ou de progression au format PDF ou utiliser la fonction « Partager avec un thérapeute » afin d'analyser les acquis et les points à travailler. L'exportation ou le partage d'un PDF relève de l'initiative exclusive du parent ou de l'éducateur authentifié.",
        ],
      },
      {
        heading: '6. Engagements stricts (Ce que nous ne faisons jamais)',
        body: [],
        bullets: [
          "Aucune publicité ciblée ou comportementale dans l'application.",
          'Aucune vente, location ou échange commercial des données des enfants ou des adultes à des tiers.',
          'Aucune géolocalisation précise (GPS).',
          "Aucune messagerie publique ni interaction avec des tiers pour l'enfant.",
        ],
      },
      {
        heading: '7. Bases légales des traitements (RGPD)',
        body: [],
        bullets: [
          "Consentement explicite du représentant légal (art. 6.1.a et art. 9.2.a du RGPD) : Pour la création du profil de l'enfant, l'enregistrement de photos/médias, la saisie de notes de suivi et les analyses pédagogiques personnalisées.",
          'Exécution du contrat (art. 6.1.b du RGPD) : Pour la création et la gestion des comptes Parents/Éducateurs et l’accès aux fonctionnalités.',
          "Intérêt légitime (art. 6.1.f du RGPD) : Strictement limité à la sécurité technique de l'application et à la correction des dysfonctionnements.",
        ],
      },
      {
        heading: '8. Infrastructure, hébergement et sous-traitants (Serveur Stockholm, AWS et Firebase)',
        body: [
          'Nous appliquons un programme écrit de sécurité des données comprenant le chiffrement en transit (TLS) et au repos, un contrôle strict des accès et des sous-traitants liés par des accords conformes à l’article 28 du RGPD :',
        ],
        bullets: [
          "Serveur principal et stockage de fichiers (AWS — Stockholm) : Hébergés sur Amazon Web Services (AWS) dans la région eu-north-1 (Stockholm, Suède), au sein de l'Espace Économique Européen (EEE).",
          'Authentification et base de données cloud (Google Firebase) : Authentification sécurisée, synchronisation et diagnostic technique sans identifiants publicitaires.',
        ],
      },
      {
        heading: '9. Transferts internationaux de données',
        body: [
          'Vos données sont hébergées en priorité sur nos serveurs situés à Stockholm (EEE). Lorsque certains services techniques impliquent un prestataire américain, les flux sont encadrés par les cadres Data Privacy Framework ou des Clauses Contractuelles Types (CCT).',
        ],
      },
      {
        heading: '10. Durée de conservation et suppression des données',
        body: [
          "Les données personnelles sont conservées uniquement pendant la durée d'activité du compte ou le temps nécessaire à la fourniture du service :",
        ],
        bullets: [
          "Les parents et éducateurs autorisés peuvent modifier ou supprimer les profils enfants, notes de suivi, photos et rapports directement dans l'application à tout moment, ou sur simple demande à Contact@kidi.life.",
          "En cas de suppression du compte, l'intégralité des données personnelles associées est définitivement effacée sous 30 jours.",
        ],
      },
      {
        heading: '11. Droits des parents et des personnes concernées (RGPD, nLPD et COPPA)',
        body: ['Les parents et représentants légaux disposent des droits suivants :'],
        bullets: [
          "Droit d'accès et de consultation de l'ensemble des données collectées concernant leur enfant ;",
          'Droit de rectification des données inexactes ;',
          "Droit à l'effacement (« droit à l'oubli ») ;",
          'Droit de refuser toute collecte ou traitement ultérieur ;',
          'Droit à la limitation, à l’opposition et à la portabilité des données ;',
          'Droit de retirer leur consentement à tout moment.',
        ],
        footer: "Pour exercer ces droits, écrivez à Contact@kidi.life. Nous répondons dans un délai maximum d'un (1) mois.",
      },
      {
        heading: '12. Droit d’introduire une réclamation',
        body: ['Vous pouvez introduire une réclamation auprès de l’autorité de contrôle compétente :'],
        bullets: [
          'En France : CNIL (www.cnil.fr)',
          'En Suisse : PFPDT (www.edoeb.admin.ch)',
          "Dans l'UE/EEE : L'autorité nationale de protection des données de votre pays.",
        ],
      },
      {
        heading: '13. Modifications de la politique',
        body: [
          "En cas de modification substantielle concernant le traitement des données des enfants, les titulaires de compte seront informés par e-mail et un nouveau consentement parental vérifiable sera recueilli avant toute mise en application.",
        ],
      },
    ],
  },
};

