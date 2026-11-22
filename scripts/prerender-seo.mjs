import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDirectory = path.join(projectRoot, 'dist');
const siteUrl = 'https://monmarchefute.com';
const defaultImage = `${siteUrl}/mon-marche-fute-og.png`;

function loadEnvFile(contents) {
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"'))
      || (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '');
    }
    process.env[match[1]] = value;
  }
}

for (const fileName of ['.env.production.local', '.env.production', '.env.local', '.env']) {
  try {
    loadEnvFile(await readFile(path.join(projectRoot, fileName), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripHtml(value) {
  return String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function articleParagraphs(value) {
  const text = String(value ?? '')
    .replace(/<br\b[^>]*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
  return text
    .split(/\r?\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join('');
}

function articleDescription(article) {
  if (typeof article.excerpt === 'string' && article.excerpt.trim()) return article.excerpt;

  const source = stripHtml(article.content);
  if (!source) return 'Consultez cet article publié par Mon marché futé.';
  if (!/[.!?]$/.test(source)) {
    const sentenceEnd = source.search(/[.!?]/);
    if (sentenceEnd >= 50) return source.slice(0, sentenceEnd + 1);
  }
  if (source.length <= 155) return source;

  const shortened = source.slice(0, 155);
  const lastSpace = shortened.lastIndexOf(' ');
  return shortened.slice(0, lastSpace > 0 ? lastSpace : 155).trim();
}

function articleSummary(article) {
  const excerpt = stripHtml(article.excerpt);
  const source = excerpt || stripHtml(article.content);
  if (source.length <= 220) return source;

  const shortened = source.slice(0, 220);
  const lastSpace = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, lastSpace > 0 ? lastSpace : 220).trim()}…`;
}

function formatPublishedDate(date) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Paris',
  }).format(new Date(date));
}

function snapshot({ heading, description, links, includePreregistrationTarget = false }) {
  const renderedLinks = links
    .map(({ href, label }) => `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`)
    .join('');
  const preregistrationTarget = includePreregistrationTarget
    ? '<section id="preinscription"><h2>Être informé du lancement</h2><p>Retrouvez le formulaire de préinscription sur cette page.</p></section>'
    : '';
  return `<main><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(description)}</p><ul>${renderedLinks}</ul>${preregistrationTarget}</main>`;
}

function replaceManagedMetadata(html, metadata) {
  let result = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(metadata.title)}</title>`);
  result = result.replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>\s*/gi, '');
  result = result.replace(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>\s*/gi, '');
  result = result.replace(/<meta\b(?=[^>]*\bname=["']twitter:[^"']+["'])[^>]*>\s*/gi, '');
  result = result.replace(/<meta\b(?=[^>]*\bproperty=["']og:[^"']+["'])[^>]*>\s*/gi, '');
  result = result.replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, '');
  result = result.replace(/<script\b(?=[^>]*\bdata-react-helmet=["'])[^>]*>[\s\S]*?<\/script>\s*/gi, '');
  result = result.replace(
    /(<div\b[^>]*\bid=["']root["'][^>]*>)[\s\S]*?(<\/div>)/i,
    `$1${metadata.contentHtml ?? ''}$2`,
  );

  const tags = [
    `<meta name="description" content="${escapeHtml(metadata.description)}" />`,
    ...(metadata.indexable ? [`<link rel="canonical" href="${escapeHtml(metadata.url)}" />`] : [
      '<meta name="robots" content="noindex,follow" />',
    ]),
    `<meta property="og:type" content="${metadata.type ?? 'website'}" />`,
    `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(metadata.description)}" />`,
    ...(metadata.indexable ? [`<meta property="og:url" content="${escapeHtml(metadata.url)}" />`] : []),
    `<meta property="og:image" content="${escapeHtml(metadata.image ?? defaultImage)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(metadata.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(metadata.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(metadata.image ?? defaultImage)}" />`,
    ...(metadata.structuredData
      ? [`<script type="application/ld+json">${JSON.stringify(metadata.structuredData).replace(/</g, '\\u003c')}</script>`]
      : []),
  ].map((tag) => tag.replace(/<(meta|link|script)\b/i, '<$1 data-react-helmet="true"'));

  return result.replace('</head>', `  ${tags.join('\n  ')}\n  </head>`);
}

const pages = new Map([
  ['/', {
    title: 'Fruits et légumes à prix accessibles à Lyon | Mon marché futé',
    description: 'Découvrez Mon marché futé : un projet de fruits et légumes à l’unité, avec retrait hebdomadaire prévu à Lyon. Soyez informé du lancement.',
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: 'Mon Marché Futé',
          inLanguage: 'fr-FR',
          publisher: { '@id': `${siteUrl}/#organization` },
        },
        {
          '@type': 'WebPage',
          '@id': `${siteUrl}/#webpage`,
          url: `${siteUrl}/`,
          name: 'Fruits et légumes à prix accessibles à Lyon | Mon marché futé',
          description: 'Découvrez Mon marché futé : un projet de fruits et légumes à l’unité, avec retrait hebdomadaire prévu à Lyon. Soyez informé du lancement.',
          isPartOf: { '@id': `${siteUrl}/#website` },
          about: { '@id': `${siteUrl}/#organization` },
          inLanguage: 'fr-FR',
        },
      ],
    },
    contentHtml: snapshot({
      heading: 'Des fruits et légumes à prix accessibles à Lyon',
      description: 'Des fruits et légumes commandés à l’unité auprès de producteurs, avec un retrait hebdomadaire à Lyon. Mon marché futé vise à rendre les fruits et légumes plus accessibles grâce à une organisation simple des commandes et du retrait.',
      links: [
        { href: '/#preinscription', label: 'Être informé du lancement' },
        { href: '/catalogue/', label: 'Catalogue' },
        { href: '/producteurs/', label: 'Producteurs' },
        { href: '/actualites/', label: 'Actualités' },
        { href: '/qui-sommes-nous/', label: 'Qui sommes-nous ?' },
        { href: '/comment-ca-marche/', label: 'Comment ça marche' },
      ],
      includePreregistrationTarget: true,
    }),
  }],
  ['/catalogue', {
    title: 'Catalogue de fruits et légumes | Mon marché futé',
    description: 'Consultez le catalogue de fruits et légumes proposés à l’unité par Mon marché futé et inscrivez-vous pour recevoir les informations sur le lancement.',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      url: `${siteUrl}/catalogue/`,
      name: 'Catalogue de fruits et légumes | Mon marché futé',
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
    contentHtml: snapshot({
      heading: 'Catalogue',
      description: 'Consultez le catalogue de fruits et légumes proposés à l’unité par Mon marché futé.',
      links: [
        { href: '/#preinscription', label: 'Être informé du lancement' },
        { href: '/producteurs/', label: 'Producteurs' },
        { href: '/actualites/', label: 'Actualités' },
      ],
    }),
  }],
  ['/producteurs', {
    title: 'Producteurs | Mon marché futé',
    description: 'Découvrez la page consacrée aux producteurs référencés par Mon marché futé et les informations disponibles sur leurs exploitations.',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      url: `${siteUrl}/producteurs/`,
      name: 'Producteurs | Mon marché futé',
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${siteUrl}/#website` },
    },
    contentHtml: snapshot({
      heading: 'Nos producteurs',
      description: 'Découvrez les maraîchers et arboriculteurs qui cultivent vos fruits et légumes.',
      links: [
        { href: '/#preinscription', label: 'Être informé du lancement' },
        { href: '/catalogue/', label: 'Catalogue' },
        { href: '/actualites/', label: 'Actualités' },
      ],
    }),
  }],
  ['/actualites', {
    title: 'Actualités | Mon marché futé',
    description: 'Lisez les actualités et articles publiés par Mon marché futé sur les fruits, les légumes et le lancement du service.',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      url: `${siteUrl}/actualites/`,
      name: 'Actualités | Mon marché futé',
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${siteUrl}/#website` },
      publisher: { '@id': `${siteUrl}/#organization` },
    },
    contentHtml: snapshot({
      heading: 'Actualités',
      description: 'Nouveautés, conseils et histoires de nos producteurs.',
      links: [
        { href: '/#preinscription', label: 'Être informé du lancement' },
        { href: '/catalogue/', label: 'Catalogue' },
        { href: '/qui-sommes-nous/', label: 'Qui sommes-nous ?' },
      ],
    }),
  }],
  ['/qui-sommes-nous', {
    title: 'Qui sommes-nous ? | Mon marché futé',
    description: 'Découvrez la mission de Mon marché futé et son approche pour organiser les commandes et le retrait des fruits et légumes.',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      url: `${siteUrl}/qui-sommes-nous/`,
      name: 'Qui sommes-nous ? | Mon marché futé',
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
    },
    contentHtml: snapshot({
      heading: 'Qui sommes-nous ?',
      description: 'Mon marché futé vise à rendre les fruits et légumes plus accessibles grâce à une organisation simple des commandes et du retrait.',
      links: [
        { href: '/#preinscription', label: 'Être informé du lancement' },
        { href: '/catalogue/', label: 'Catalogue' },
        { href: '/contact/', label: 'Contact' },
      ],
    }),
  }],
  ['/comment-ca-marche', {
    title: 'Comment fonctionne Mon marché futé à Lyon ?',
    description: 'Découvrez Mon marché futé à Lyon : commande de fruits et légumes à l’unité et choix du point et du créneau de retrait au moment de la commande.',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${siteUrl}/comment-ca-marche/#webpage`,
      url: `${siteUrl}/comment-ca-marche/`,
      name: 'Comment fonctionne Mon marché futé à Lyon ?',
      description: 'Découvrez Mon marché futé à Lyon : commande de fruits et légumes à l’unité et choix du point et du créneau de retrait au moment de la commande.',
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${siteUrl}/#website` },
      about: { '@id': `${siteUrl}/#organization` },
    },
    contentHtml: `<main>
      <h1>Comment fonctionne Mon marché futé à Lyon ?</h1>
      <section><h2>Mon marché fûté à Lyon</h2><p>Mon marché futé vise à rendre les fruits et légumes plus accessibles grâce à une organisation simple des commandes et du retrait. Le service s’organise autour d’un point de retrait à Lyon.</p></section>
      <section><h2>La commande de fruits et légumes à l’unité</h2><p>Les fruits et légumes se commandent à l’unité, en ligne.</p></section>
      <section><h2>Un retrait une fois par semaine à Lyon</h2><p>Le retrait a lieu une fois par semaine à Lyon. Au moment de la commande, vous choisissez le point de retrait ainsi que le créneau disponible (jour et horaires).</p></section>
      <section><h2>FAQ pratique</h2>
        <h3>Comment commander les fruits et légumes ?</h3><p>Les fruits et légumes se commandent à l’unité, en ligne.</p>
        <h3>Où et quand retirer une commande ?</h3><p>Le retrait a lieu une fois par semaine à Lyon. Vous choisissez le point de retrait et le créneau disponible (jour et horaires) au moment de la commande.</p>
      </section>
      <section><h2>Une question sur le fonctionnement ?</h2><p><a href="/contact/">Contactez Mon marché futé</a></p></section>
      <nav aria-label="Liens utiles"><ul>
        <li><a href="/">Accueil</a></li>
        <li><a href="/qui-sommes-nous/">Qui sommes-nous ?</a></li>
      </ul></nav>
    </main>`,
  }],
  ['/protection-des-donnees-personnelles', {
    title: 'Protection des données personnelles | Mon marché futé',
    description: 'Découvrez comment Mon marché futé collecte, utilise, conserve et protège vos données personnelles, ainsi que vos droits concernant vos informations.',
    contentHtml: `<main>
      <h1>Protection des données personnelles</h1>
      <div class="privacy-policy">
      <div class="privacy-policy-intro">
      <p><strong>Mon marché futé attache une grande importance à la protection de vos données personnelles</strong> et au respect de votre vie privée.</p>
      <p>Cette page a pour objectif de vous informer, de manière claire et transparente, sur les données personnelles qui peuvent être collectées lorsque vous utilisez notre site, les finalités pour lesquelles elles sont traitées, les destinataires éventuels, la durée de conservation et les droits dont vous disposez.</p>
      <p>Cette politique peut évoluer en fonction du développement du service, des outils utilisés et de la réglementation applicable.</p>
      </div>
      <section><h2>1. Objet de cette politique</h2>
        <p>La présente politique de protection des données personnelles décrit la manière dont Mon marché futé collecte, utilise, conserve et protège les données personnelles des personnes qui visitent son site, s’y préinscrivent, le contactent ou utilisent ses services.</p>
        <p>Elle s’applique à l’ensemble des traitements réalisés par Mon marché futé dans le cadre de son site internet et de ses activités de communication.</p>
        <p>Elle ne concerne pas les sites internet de tiers accessibles depuis notre site, notamment les sites des producteurs, partenaires ou prestataires externes. Ces sites disposent de leurs propres politiques de confidentialité.</p>
      </section>
      <section><h2>2. Responsable du traitement</h2>
        <p><strong>Mon marché futé est responsable du traitement</strong> des données personnelles collectées via ce site.</p>
        <p>Le responsable du traitement détermine les finalités et les moyens du traitement des données personnelles.</p>
        <p>Toute question relative à la protection des données personnelles peut être adressée à :<br><a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a></p>
      </section>
      <section><h2>3. Données personnelles collectées</h2>
        <p>Les données personnelles collectées dépendent de la manière dont vous utilisez le site.</p>
        <h3>3.1 Données de préinscription</h3>
        <p>Lorsque vous remplissez le formulaire de préinscription, nous collectons <strong>uniquement votre adresse e-mail</strong>.</p>
        <p>Cette information est utilisée afin de vous informer du lancement de Mon marché futé et de vous transmettre des informations relatives au service.</p>
        <h3>3.2 Données transmises via le formulaire de contact</h3>
        <p>Si vous utilisez le formulaire de contact ou nous écrivez directement par e-mail, nous pouvons collecter les informations suivantes :</p>
        <ul><li>Votre <strong>nom</strong>, si vous choisissez de l’indiquer.</li><li>Votre <strong>adresse e-mail</strong>.</li><li>Le <strong>contenu de votre message</strong>.</li><li>Toute information que vous décidez de nous transmettre volontairement.</li></ul>
        <p>Nous vous invitons à ne pas transmettre d’informations sensibles qui ne sont pas nécessaires au traitement de votre demande.</p>
        <h3>3.3 Données liées à une future commande</h3>
        <p>Lorsque le service sera lancé, certaines informations pourront être collectées afin de permettre la passation et le suivi d’une commande, notamment :</p>
        <ul><li><strong>Nom et prénom</strong>.</li><li><strong>Adresse e-mail</strong>.</li><li><strong>Numéro de téléphone</strong>, si nécessaire pour organiser le retrait ou vous contacter.</li><li>Adresse de facturation ou de livraison, le cas échéant.</li><li>Informations relatives aux produits commandés.</li><li>Informations relatives au paiement, traitées par le prestataire de paiement concerné.</li><li>Informations nécessaires à l’organisation du retrait.</li></ul>
        <p>Ces données ne seront collectées que lorsqu’elles seront nécessaires à l’exécution de la commande et au bon fonctionnement du service.</p>
        <h3>3.4 Données techniques et de navigation</h3>
        <p>Lors de votre visite sur le site, certaines informations techniques peuvent être collectées, notamment :</p>
        <ul><li><strong>Adresse IP</strong>.</li><li><strong>Type de navigateur</strong>.</li><li><strong>Type d’appareil</strong>.</li><li><strong>Système d’exploitation</strong>.</li><li><strong>Pages consultées</strong>.</li><li><strong>Date et heure</strong> de consultation.</li><li>Source de provenance de la visite.</li><li>Informations relatives aux cookies et traceurs, selon vos préférences.</li></ul>
        <p>Ces informations peuvent être utilisées afin d’assurer le bon fonctionnement du site, d’en mesurer l’audience et d’améliorer l’expérience utilisateur.</p>
      </section>
      <section><h2>4. Finalités du traitement</h2>
        <p>Vos données personnelles peuvent être utilisées pour les finalités suivantes :</p>
        <h3>4.1 Vous informer du lancement</h3>
        <p><strong>Votre adresse e-mail</strong> peut être utilisée afin de vous informer de l’ouverture de Mon marché futé, de la mise en place des points de retrait, des produits disponibles et des modalités de fonctionnement du service.</p>
        <h3>4.2 Vous envoyer des informations</h3>
        <p>Si vous y avez consenti, votre adresse e-mail peut être utilisée afin de vous transmettre des informations sur :</p>
        <ul><li>Le <strong>lancement du service</strong>.</li><li>Les points de retrait.</li><li>Les produits de saison.</li><li>Les actualités de Mon marché futé.</li><li>Les informations relatives aux producteurs partenaires.</li></ul>
        <p><strong>Vous pouvez retirer votre consentement à tout moment.</strong></p>
        <h3>4.3 Répondre à vos demandes</h3>
        <p>Les informations transmises via le formulaire de contact ou par e-mail sont utilisées afin de répondre à vos questions, traiter vos demandes et assurer le suivi de nos échanges.</p>
        <h3>4.4 Gérer les commandes et les retraits</h3>
        <p>Une fois le service lancé, vos données peuvent être utilisées afin de :</p>
        <ul><li>Créer et gérer votre compte, le cas échéant.</li><li><strong>Traiter vos commandes</strong>.</li><li><strong>Organiser le retrait</strong> de vos produits.</li><li>Vous informer de la disponibilité de votre commande.</li><li>Gérer les éventuels incidents, retards ou réclamations.</li><li>Assurer le suivi client.</li></ul>
        <h3>4.5 Améliorer le site</h3>
        <p>Les données techniques et de navigation peuvent être utilisées afin de :</p>
        <ul><li><strong>Mesurer l’audience</strong> du site.</li><li>Comprendre les pages les plus consultées.</li><li>Détecter d’éventuels dysfonctionnements.</li><li>Améliorer la navigation et l’expérience utilisateur.</li><li>Adapter certains contenus ou fonctionnalités.</li></ul>
        <h3>4.6 Respecter nos obligations légales</h3>
        <p>Vos données peuvent également être utilisées afin de respecter les obligations légales, comptables, fiscales ou administratives applicables.</p>
      </section>
      <section><h2>5. Bases légales du traitement</h2>
        <p>Le traitement de vos données repose sur les bases légales suivantes, selon la finalité concernée :</p>
        <h3>5.1 Consentement</h3>
        <p>Le traitement de votre adresse e-mail à des fins d’information, de préinscription ou d’envoi de communications repose sur votre consentement.</p>
        <p>Vous pouvez retirer votre consentement à tout moment, sans que cela affecte la licéité du traitement réalisé avant le retrait.</p>
        <h3>5.2 Exécution du contrat</h3>
        <p>Lorsque vous passez commande, le traitement de vos données est nécessaire à l’exécution du contrat conclu entre vous et Mon marché futé.</p>
        <p>Il peut s’agir du traitement de la commande, de l’organisation du retrait, de la communication relative à la commande ou de la gestion du service client.</p>
        <h3>5.3 Intérêt légitime</h3>
        <p>Certains traitements peuvent reposer sur notre intérêt légitime, notamment afin d’assurer la sécurité du site, d’améliorer son fonctionnement ou de prévenir les utilisations abusives.</p>
        <p>Ces traitements sont réalisés dans le respect de vos droits et libertés.</p>
        <h3>5.4 Obligation légale</h3>
        <p>Certains traitements peuvent être nécessaires au respect d’obligations légales, comptables, fiscales ou administratives.</p>
      </section>
      <section><h2>6. Destinataires des données</h2>
        <p>Vos données personnelles ne sont ni vendues ni cédées à des tiers à des fins commerciales.</p>
        <p>Elles peuvent être communiquées aux catégories de destinataires suivantes, uniquement lorsque cela est nécessaire :</p>
        <h3>6.1 Prestataires techniques</h3>
        <p>Nous pouvons faire appel à des prestataires techniques afin d’assurer le fonctionnement du site, notamment :</p>
        <ul><li>Hébergement du site.</li><li>Gestion du formulaire de préinscription.</li><li>Envoi d’e-mails.</li><li>Mesure d’audience.</li><li>Sécurité informatique.</li><li>Maintenance technique.</li><li>Gestion des paiements, une fois le service lancé.</li></ul>
        <p>Ces prestataires peuvent avoir accès à certaines données dans la limite de ce qui est nécessaire à l’exécution de leur mission.</p>
        <h3>6.2 Producteurs partenaires</h3>
        <p>Lorsque cela est nécessaire à l’organisation d’une commande ou à la préparation d’un retrait, certaines informations peuvent être transmises aux producteurs ou fournisseurs concernés.</p>
        <p>Ces transmissions seront limitées au strict nécessaire.</p>
        <h3>6.3 Autorités compétentes</h3>
        <p>Vos données peuvent être communiquées aux autorités compétentes, uniquement en cas d’obligation légale, de réquisition ou de demande conforme à la réglementation applicable.</p>
      </section>
      <section><h2>7. Transferts de données hors Union européenne</h2>
        <p>Certains prestataires techniques peuvent être établis hors de l’Union européenne.</p>
        <p>Dans ce cas, des mesures appropriées sont mises en œuvre afin d’assurer un niveau de protection suffisant de vos données, conformément à la réglementation applicable.</p>
        <p>Ces transferts ne sont réalisés que lorsque cela est nécessaire au fonctionnement du service ou à la fourniture d’un outil technique.</p>
      </section>
      <section><h2>8. Durée de conservation</h2>
        <p>Les données personnelles sont conservées pendant une durée limitée et nécessaire aux finalités pour lesquelles elles ont été collectées.</p>
        <h3>8.1 Données de préinscription</h3>
        <p>Les données de préinscription sont conservées jusqu’au lancement du service ou jusqu’à votre demande de suppression.</p>
        <p>Après le lancement, elles peuvent être conservées si vous devenez client, afin de permettre la gestion de votre compte et de vos commandes.</p>
        <h3>8.2 Données de contact</h3>
        <p>Les données transmises via le formulaire de contact sont conservées pendant la durée nécessaire au traitement de votre demande, puis supprimées ou anonymisées, sauf obligation légale contraire.</p>
        <h3>8.3 Données de commande</h3>
        <p>Une fois le service lancé, les données liées à une commande sont conservées pendant la durée nécessaire au traitement de la commande, au service client et au respect des obligations légales, comptables et fiscales applicables.</p>
        <h3>8.4 Données techniques</h3>
        <p>Les données techniques et de navigation sont conservées pendant une durée limitée, selon la finalité du traitement et les outils utilisés.</p>
      </section>
      <section><h2>9. Sécurité des données</h2>
        <p>Mon marché futé met en œuvre des mesures raisonnables afin de protéger vos données personnelles contre tout accès non autorisé, toute perte, toute altération ou toute utilisation abusive.</p>
        <p>Ces mesures peuvent inclure :</p>
        <ul><li>Limiter l’accès aux données aux personnes autorisées.</li><li>Utiliser des outils techniques adaptés.</li><li>Mettre à jour les systèmes utilisés.</li><li>Limiter la collecte aux données nécessaires.</li><li>Sensibiliser les personnes ayant accès aux données.</li></ul>
        <p>Aucun système n’est totalement inviolable. Nous vous invitons donc à utiliser un mot de passe unique et sécurisé, si un compte est créé sur le site.</p>
      </section>
      <section><h2>10. Vos droits</h2>
        <p>Conformément à la réglementation applicable en matière de protection des données personnelles, vous disposez des droits suivants :</p>
        <h3>10.1 Droit d’accès</h3><p>Vous pouvez demander à accéder aux données personnelles que nous détenons à votre sujet.</p>
        <h3>10.2 Droit de rectification</h3><p>Vous pouvez demander la rectification de données personnelles inexactes ou incomplètes.</p>
        <h3>10.3 Droit à l’effacement</h3><p>Vous pouvez demander la suppression de vos données personnelles, dans les limites prévues par la réglementation applicable.</p>
        <h3>10.4 Droit à la limitation du traitement</h3><p>Vous pouvez demander la limitation du traitement de vos données dans certains cas prévus par la réglementation.</p>
        <h3>10.5 Droit d’opposition</h3><p>Vous pouvez vous opposer au traitement de vos données dans certains cas, notamment lorsque le traitement repose sur notre intérêt légitime.</p>
        <h3>10.6 Droit à la portabilité</h3><p>Lorsque cela s’applique, vous pouvez demander la portabilité de vos données dans un format structuré, couramment utilisé et lisible par machine.</p>
        <h3>10.7 Droit de retirer votre consentement</h3>
        <p>Lorsque le traitement repose sur votre consentement, vous pouvez le retirer à tout moment.</p>
        <p>Le retrait du consentement ne remet pas en cause la licéité du traitement effectué avant ce retrait.</p>
        <h3>10.8 Droit d’introduire une réclamation</h3>
        <p>Vous pouvez introduire une réclamation auprès de la CNIL : <a href="https://www.cnil.fr">https://www.cnil.fr</a></p>
      </section>
      <section><h2>11. Comment exercer vos droits</h2>
        <p>Pour exercer vos droits ou poser une question relative à la protection de vos données personnelles, vous pouvez nous écrire à :<br><a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a></p>
        <p>Afin de pouvoir traiter votre demande, nous pouvons vous demander de justifier votre identité.</p>
        <p>Nous nous engageons à vous répondre dans les meilleurs délais, dans le respect de la réglementation applicable.</p>
      </section>
      <section><h2>12. Cookies et traceurs</h2>
        <p>Notre site peut utiliser des cookies et des traceurs afin d’assurer son bon fonctionnement, de mesurer son audience et d’améliorer votre expérience.</p>
        <p>Les cookies strictement nécessaires au fonctionnement du site peuvent être utilisés sans consentement préalable.</p>
        <p>Les cookies de mesure d’audience, de personnalisation ou de publicité, lorsqu’ils sont utilisés, nécessitent votre consentement préalable.</p>
        <p>Vous pouvez gérer vos préférences à tout moment via l’onglet « Gérer le consentement analytique » présent dans le bandeau du bas.</p>
        <p>Pour en savoir plus sur les cookies susceptibles d’être utilisés sur le site, consultez notre page <a href="/utilisation-des-cookies/">Utilisation des cookies</a>.</p>
      </section>
      <section><h2>13. Modifications de cette politique</h2>
        <p>Cette politique peut être mise à jour afin de refléter l’évolution du service, des outils utilisés, des partenaires ou de la réglementation applicable.</p>
        <p>La date de dernière mise à jour sera indiquée en bas de page.</p>
        <p>Nous vous invitons à consulter régulièrement cette page afin de rester informé des éventuelles modifications.</p>
      </section>
      <section><h2>14. Contact</h2>
        <p>Pour toute question relative à la protection de vos données personnelles, vous pouvez nous contacter à :<br><a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a></p>
      </section>
      <p><small>Dernière mise à jour : 22 novembre 2026.</small></p>
      </div>
    </main>`,
  }],
  ['/utilisation-des-cookies', {
    title: 'Utilisation des cookies | Mon marché futé',
    description: 'Comprenez ce qu’est un cookie, lesquels peuvent être utilisés sur Mon marché futé et comment gérer votre consentement à la mesure d’audience.',
    contentHtml: `<main>
      <h1>Utilisation des cookies</h1>
      <div class="privacy-policy">
        <div class="privacy-policy-intro">
          <p>Cette page vous explique ce qu’est un cookie, les traceurs susceptibles d’être utilisés sur Mon marché futé et la manière de gérer votre choix.</p>
        </div>
        <section><h2>Qu’est-ce qu’un cookie ?</h2>
          <p>Un cookie est un petit fichier enregistré par un site dans le navigateur de votre appareil. Il peut permettre au site de reconnaître ce navigateur ou de mémoriser certaines informations lors de votre navigation.</p>
          <p>Des technologies similaires peuvent enregistrer des informations dans le navigateur sans être des cookies. C’est le cas du stockage local (<em>localStorage</em>), utilisé par le site pour mémoriser votre choix concernant la mesure d’audience.</p>
        </section>
        <section><h2>Cookies et technologies utilisés</h2>
          <h3>Enregistrement de votre choix</h3>
          <p>Le site mémorise votre réponse (« accepté » ou « refusé ») dans le stockage local de votre navigateur, sous la clé <code>mmf-analytics-consent</code>. Cette information n’est pas un cookie. Elle reste enregistrée jusqu’à ce que vous l’effaciez dans votre navigateur ou que vous supprimiez les données du site.</p>
          <h3>Mesure d’audience avec Google Analytics 4</h3>
          <p>Si vous acceptez la mesure d’audience, le site charge Google Analytics 4 (GA4). Selon la configuration du service, GA4 peut utiliser des cookies analytiques tels que <code>_ga</code> et <code>_ga_9X06PB2MDB</code>, afin de distinguer un navigateur et d’établir des statistiques de fréquentation.</p>
          <p>Le code applicatif ne crée pas directement de cookies pour mémoriser votre consentement. La configuration applicative examinée n’identifie pas d’autres cookies ; les services tiers ou l’hébergement peuvent toutefois relever de configurations distinctes.</p>
        </section>
        <section><h2>À quoi sert GA4 ?</h2>
          <p>GA4 sert à mesurer la fréquentation et certains parcours de navigation. Le site lui transmet notamment des événements correspondant aux pages consultées, aux clics sur certains boutons de préinscription et aux préinscriptions réussies.</p>
          <p>Les événements personnalisés envoyés par le code du site ne contiennent pas l’adresse e-mail saisie dans le formulaire. GA4 peut toutefois traiter des informations techniques et de navigation selon sa propre configuration. Ces mesures ne sont pas destinées à identifier directement les visiteurs.</p>
        </section>
        <section><h2>Votre choix et sa modification</h2>
          <p>Le script de mesure d’audience n’est chargé qu’après votre acceptation. Si vous refusez, il n’est pas chargé. Vous pouvez modifier votre choix à tout moment avec le bouton « Gérer le consentement analytique » situé dans le pied de page.</p>
          <p>Vous pouvez également supprimer les cookies ou les données locales depuis les réglages de votre navigateur. Si vous effacez le stockage local du site, votre choix de consentement ne sera plus mémorisé et le bandeau pourra s’afficher de nouveau.</p>
        </section>
        <section><h2>Contact</h2>
          <p>Pour toute question relative aux cookies ou à la mesure d’audience, vous pouvez nous écrire à :<br><a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a></p>
        </section>
        <p><small>Dernière mise à jour : 22 novembre 2026.</small></p>
      </div>
    </main>`,
  }],
  ['/contact', {
    title: 'Contact | Mon marché futé',
    description: 'Contactez Mon marché futé pour poser une question ou transmettre un message via le formulaire.',
    contentHtml: snapshot({
      heading: 'Contactez-nous',
      description: 'Une question ou besoin d’aide ? Écrivez-nous via ce formulaire.',
      links: [
        { href: '/#preinscription', label: 'Être informé du lancement' },
        { href: '/qui-sommes-nous/', label: 'Qui sommes-nous ?' },
      ],
    }),
  }],
  ['/devenir-producteur', {
    title: 'Proposer ses produits | Mon marché futé',
    description: 'Informations destinées aux producteurs qui souhaitent proposer leurs produits sur Mon marché futé.',
    contentHtml: snapshot({
      heading: 'Vendre sur Mon marché futé',
      description: 'Vous souhaitez proposer vos produits sur Mon marché futé ? Contactez-nous via le formulaire dédié.',
      links: [
        { href: '/contact/', label: 'Accéder au formulaire de contact' },
        { href: '/#preinscription', label: 'Être informé du lancement' },
      ],
    }),
  }],
]);

const nonIndexablePages = new Map([
  ['/engagements', {
    title: 'Engagements | Mon marché futé',
    description: 'Les principes et engagements présentés par Mon marché futé.',
  }],
  ['/faq', {
    title: 'Questions fréquentes | Mon marché futé',
    description: 'Réponses aux questions courantes sur le fonctionnement du service Mon marché futé.',
  }],
  ['/cgv', {
    title: 'Conditions générales de vente | Mon marché futé',
    description: 'Conditions générales de vente de Mon marché futé.',
  }],
  ['/mentions-legales', {
    title: 'Mentions légales | Mon marché futé',
    description: 'Mentions légales de Mon marché futé.',
  }],
  ['/confidentialite', {
    title: 'Politique de confidentialité | Mon marché futé',
    description: 'Informations sur la collecte et l’utilisation des données par Mon marché futé.',
    contentHtml: `<main>
      <h1>Politique de confidentialité</h1>
      <h2>Préinscription</h2>
      <p>Lorsque vous demandez à être informé du lancement, votre adresse e-mail est enregistrée dans Supabase afin de vous envoyer une information liée à cette demande. Elle n’est pas transmise à Google Analytics.</p>
      <h2>Mesure d’audience et consentement</h2>
      <p>Avec votre accord, Google Analytics 4 (Google) mesure la fréquentation du site et les clics sur les appels à la préinscription. Les événements analytiques concernés sont les pages consultées, les clics sur ces appels et les inscriptions effectivement enregistrées. Aucun e-mail, hash d’e-mail, token, identifiant utilisateur ou contenu de formulaire n’est envoyé dans ces événements.</p>
      <p>Google Analytics n’est chargé qu’après acceptation de la mesure d’audience. Vous pouvez accepter ou refuser dans la bannière, puis modifier votre choix à tout moment avec le bouton « Gérer le consentement analytique » en pied de page. Votre choix est mémorisé dans le stockage local de votre navigateur. Le refus n’empêche pas l’utilisation du formulaire de préinscription.</p>
      <p>Les signaux de stockage analytique et publicitaire de Google Consent Mode v2 sont configurés selon votre choix. Le stockage publicitaire, l’utilisation des données à des fins publicitaires et la personnalisation des annonces restent refusés.</p>
      <p>La durée de conservation applicable aux données Google Analytics doit être confirmée à partir du paramétrage du compte GA4 avant publication de cette information.</p>
      <h2>Vos droits</h2>
      <p>Conformément au RGPD, vous pouvez demander l’accès à vos données, leur rectification ou leur effacement, vous opposer à certains traitements et retirer votre consentement à la mesure d’audience. Pour exercer vos droits concernant les données de préinscription, utilisez le formulaire de contact du site. Vous pouvez aussi modifier le consentement analytique depuis le pied de page.</p>
      <p>Vous pouvez introduire une réclamation auprès de la CNIL. Les informations de contact du responsable de traitement et la durée de conservation définitive doivent être confirmées avant la mise en production de cette politique.</p>
    </main>`,
  }],
]);

const nonIndexableRoutes = [
  '/connexion',
  '/inscription',
  '/mot-de-passe-oublie',
  '/panier',
  '/commander',
  '/commandes',
  '/profil',
  '/producteur',
  '/producteur/inscription',
  '/producteur/produits',
  '/producteur/commandes',
  '/admin',
  '/admin/producteurs',
  '/admin/utilisateurs',
  '/admin/produits',
  '/admin/tarifs',
  '/admin/messagerie',
  '/admin/evenements',
  '/admin/ajouter-producteur',
  '/admin/actualites',
];

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Prérendu SEO impossible : VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY doivent être disponibles au build.');
}

const postsUrl = new URL('/rest/v1/blog_posts', supabaseUrl);
postsUrl.searchParams.set('select', 'slug,title,excerpt,content,image_url,published_at');
postsUrl.searchParams.set('published_at', 'not.is.null');
postsUrl.searchParams.set('order', 'published_at.desc');

const postsResponse = await fetch(postsUrl, {
  headers: {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${supabaseAnonKey}`,
  },
});
if (!postsResponse.ok) {
  throw new Error(`Prérendu SEO impossible : Supabase a répondu avec le statut ${postsResponse.status}.`);
}

const posts = await postsResponse.json();
if (!Array.isArray(posts)) {
  throw new Error('Prérendu SEO impossible : la réponse Supabase des articles est invalide.');
}
const publishedPosts = posts.filter((post) => post.published_at);
if (publishedPosts.some((post) => (
  !post.slug
  || !post.title
  || !Number.isFinite(Date.parse(post.published_at))
  || !articleSummary(post)
))) {
  throw new Error('Prérendu SEO impossible : un article publié ne possède pas un titre, un slug, un résumé ou une date valide.');
}

async function fetchPublicRows(table, filters) {
  const rowsUrl = new URL(`/rest/v1/${table}`, supabaseUrl);
  for (const [key, value] of Object.entries(filters)) {
    rowsUrl.searchParams.set(key, value);
  }

  const response = await fetch(rowsUrl, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Prérendu SEO impossible : Supabase a répondu avec le statut ${response.status} pour ${table}.`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows)) {
    throw new Error(`Prérendu SEO impossible : la réponse Supabase de ${table} est invalide.`);
  }
  return rows;
}

const products = await fetchPublicRows('products', {
  select: 'id,name',
  is_active: 'eq.true',
  pricing_status: 'eq.validated',
  order: 'created_at.desc',
});
const producers = await fetchPublicRows('producers', {
  select: 'id,company_name,description,logo_url,address,city,region,postal_code',
  status: 'eq.active',
  order: 'company_name.asc',
});

const indexHtml = await readFile(path.join(distDirectory, 'index.html'), 'utf8');
const sitemapPath = path.join(distDirectory, 'sitemap.xml');
const sitemap = await readFile(sitemapPath, 'utf8');
const previousSitemapRoutes = [...sitemap.matchAll(/<loc>\s*https?:\/\/[^/]+(\/[^<]*)<\/loc>/gi)]
  .map((match) => match[1] || '/');

function normalizeRoute(route) {
  if (route === '/') return route;
  return `/${route.replace(/^\/+|\/+$/g, '')}/`;
}

function outputPath(route) {
  const normalizedRoute = normalizeRoute(route);
  return normalizedRoute === '/'
    ? path.join(distDirectory, 'index.html')
    : path.join(distDirectory, ...normalizedRoute.split('/').filter(Boolean), 'index.html');
}

async function writePage(route, metadata) {
  const normalizedRoute = normalizeRoute(route);
  const canonicalUrl = `${siteUrl}${normalizedRoute}`;
  const pageHtml = replaceManagedMetadata(indexHtml, {
    ...metadata,
    url: canonicalUrl,
  });
  const filePath = outputPath(normalizedRoute);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, pageHtml, 'utf8');
}

const postsBySlug = new Map(publishedPosts.map((post) => [post.slug, post]));
const cataloguePage = pages.get('/catalogue');
const producerPage = pages.get('/producteurs');
const catalogueItems = products
  .filter((product) => product.id && product.name)
  .map((product, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: product.name,
    url: `${siteUrl}/produit/${encodeURIComponent(product.id)}`,
  }));
const producerItems = producers
  .filter((producer) => producer.id && producer.company_name)
  .map((producer, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Organization',
      name: producer.company_name,
      url: `${siteUrl}/producteur/${encodeURIComponent(producer.id)}`,
      ...(producer.description ? { description: producer.description } : {}),
      ...(producer.logo_url ? { image: new URL(producer.logo_url, siteUrl).toString() } : {}),
      ...(producer.city || producer.address ? {
        address: {
          '@type': 'PostalAddress',
          ...(producer.address ? { streetAddress: producer.address } : {}),
          ...(producer.city ? { addressLocality: producer.city } : {}),
          ...(producer.region ? { addressRegion: producer.region } : {}),
          ...(producer.postal_code ? { postalCode: producer.postal_code } : {}),
          addressCountry: 'FR',
        },
      } : {}),
    },
  }));

cataloguePage.structuredData.mainEntity = catalogueItems.length > 0
  ? {
      '@type': 'ItemList',
      numberOfItems: catalogueItems.length,
      itemListElement: catalogueItems,
    }
  : undefined;
cataloguePage.contentHtml = `<main>
  <h1>Catalogue</h1>
  <p>Consultez le catalogue de fruits et légumes proposés à l’unité par Mon marché futé.</p>
  ${catalogueItems.length > 0
    ? `<section><h2>Fruits et légumes</h2><ul>${catalogueItems.map((item) => `<li><a href="${escapeHtml(new URL(item.url).pathname)}">${escapeHtml(item.name)}</a></li>`).join('')}</ul></section>`
    : ''}
  <ul><li><a href="/#preinscription">Être informé du lancement</a></li><li><a href="/producteurs/">Producteurs</a></li></ul>
</main>`;

producerPage.structuredData.mainEntity = producerItems.length > 0
  ? {
      '@type': 'ItemList',
      numberOfItems: producerItems.length,
      itemListElement: producerItems,
    }
  : undefined;
producerPage.contentHtml = `<main>
  <h1>Nos producteurs</h1>
  <p>Découvrez les maraîchers et arboriculteurs qui cultivent vos fruits et légumes.</p>
  ${producerItems.length > 0
    ? `<section><h2>Producteurs référencés</h2><ul>${producerItems.map((item) => `<li><a href="${escapeHtml(new URL(item.item.url).pathname)}">${escapeHtml(item.item.name)}</a></li>`).join('')}</ul></section>`
    : ''}
  <ul><li><a href="/#preinscription">Être informé du lancement</a></li><li><a href="/catalogue/">Catalogue</a></li></ul>
</main>`;
const newsPage = pages.get('/actualites');
newsPage.structuredData.blogPost = publishedPosts.map((post) => {
  const route = normalizeRoute(`/actualites/${post.slug}`);
  const summary = articleSummary(post);
  return {
    '@type': 'BlogPosting',
    headline: post.title,
    url: `${siteUrl}${route}`,
    datePublished: post.published_at,
    ...(summary ? { description: summary } : {}),
    mainEntityOfPage: `${siteUrl}${route}`,
    publisher: { '@id': `${siteUrl}/#organization` },
  };
});

const previousArticleRoutes = previousSitemapRoutes
  .map(normalizeRoute)
  .filter((route) => route.startsWith('/actualites/') && route !== '/actualites/');

for (const route of previousArticleRoutes) {
  const slug = decodeURIComponent(route.slice('/actualites/'.length, -1));
  if (!postsBySlug.has(slug)) {
    throw new Error(`Le sitemap référence un article non publié ou introuvable : ${route}`);
  }
}

for (const [route, metadata] of pages) {
  let contentHtml = metadata.contentHtml;
  if (route === '/actualites') {
    const articles = publishedPosts.map((post) => {
      const articleUrl = `/actualites/${encodeURIComponent(post.slug)}/`;
      return `<article>
        <h2><a href="${escapeHtml(articleUrl)}">${escapeHtml(post.title)}</a></h2>
        <time datetime="${escapeHtml(post.published_at)}">${escapeHtml(formatPublishedDate(post.published_at))}</time>
        <p>${escapeHtml(articleSummary(post))}</p>
      </article>`;
    }).join('');
    contentHtml = `<main>
      <h1>Actualités</h1>
      <p>${escapeHtml(metadata.description)}</p>
      <section aria-label="Articles publiés">${articles}</section>
      <p><a href="/#preinscription">Être informé du lancement à Lyon</a></p>
      <nav aria-label="Liens utiles"><ul>
        <li><a href="/catalogue/">Catalogue</a></li>
        <li><a href="/qui-sommes-nous/">Qui sommes-nous ?</a></li>
      </ul></nav>
    </main>`;
  }
  await writePage(route, { ...metadata, contentHtml, indexable: true });
}

for (const [route, metadata] of nonIndexablePages) {
  await writePage(route, { ...metadata, indexable: false });
}

await writePage('/blog', {
  title: 'Actualités | Mon marché futé',
  description: 'Retrouvez les actualités de Mon marché futé.',
  indexable: false,
  contentHtml: '',
});

for (const route of nonIndexableRoutes) {
  await writePage(route, {
    title: 'Espace personnel | Mon marché futé',
    description: 'Espace personnel de Mon marché futé.',
    indexable: false,
    contentHtml: '',
  });
}

for (const post of posts) {
  if (!post.published_at) continue;

  const route = normalizeRoute(`/actualites/${post.slug}`);
  const canonicalUrl = `${siteUrl}${route}`;
  const description = articleDescription(post);
  const image = post.image_url ? new URL(post.image_url, siteUrl).toString() : undefined;
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    ...(image ? { image: [image] } : {}),
    datePublished: post.published_at,
    description,
    publisher: { '@id': `${siteUrl}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
    inLanguage: 'fr-FR',
  };
  const articleContent = articleParagraphs(post.content);
  const relatedPosts = publishedPosts
    .filter((relatedPost) => relatedPost.slug !== post.slug)
    .slice(0, 3);
  const relatedArticlesHtml = relatedPosts.length > 0
    ? `<ul>${relatedPosts.map((relatedPost) => (
      `<li><a href="/actualites/${escapeHtml(encodeURIComponent(relatedPost.slug))}/">${escapeHtml(relatedPost.title)}</a></li>`
    )).join('')}</ul>`
    : '<p>Aucun autre article publié pour le moment.</p>';
  const contentHtml = `<main>
    <p><time datetime="${escapeHtml(post.published_at)}">Publié le ${escapeHtml(formatPublishedDate(post.published_at))}</time></p>
    <h1>${escapeHtml(post.title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p><a href="/actualites/">Toutes les actualités</a></p>
    <div class="article-content">${articleContent}</div>
    <aside>
      <p>Pour découvrir le fonctionnement des commandes et du retrait à Lyon, consultez la page <a href="/comment-ca-marche/">Comment ça marche ?</a></p>
    </aside>
    <section aria-labelledby="related-articles-title">
      <h2 id="related-articles-title">À lire aussi</h2>
      ${relatedArticlesHtml}
    </section>
  </main>`;

  await writePage(route, {
    title: `${post.title} | Mon marché futé`,
    description,
    image,
    type: 'article',
    structuredData: articleSchema,
    indexable: true,
    contentHtml,
  });
  await writePage(`/blog/${post.slug}`, {
    title: 'Redirection vers les actualités | Mon marché futé',
    description: 'Retrouvez cet article dans les actualités de Mon marché futé.',
    indexable: false,
    contentHtml: '',
  });
}

const indexableRouteKeys = new Set([...pages.keys()].map((route) => normalizeRoute(route)));
const sitemapRoutes = [
  ...previousSitemapRoutes
    .map(normalizeRoute)
    .filter((route) => indexableRouteKeys.has(route) || route.startsWith('/actualites/')),
  ...[...pages.keys()].map(normalizeRoute),
  ...publishedPosts
    .map((post) => normalizeRoute(`/actualites/${post.slug}`)),
];
const uniqueRoutes = [...new Set(sitemapRoutes)];
const sitemapEntries = uniqueRoutes.map((route) => (
  `  <url>\n    <loc>${siteUrl}${escapeHtml(route)}</loc>\n  </url>`
));

await writeFile(
  sitemapPath,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n')}\n</urlset>\n`,
  'utf8',
);

console.log(`SEO prerendered for ${pages.size} public pages and ${posts.length} published article(s).`);
