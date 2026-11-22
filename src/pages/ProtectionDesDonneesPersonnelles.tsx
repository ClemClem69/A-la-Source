import SeoMetadata from '../components/SeoMetadata';
import { Link } from 'react-router-dom';

const pageTitle = 'Protection des données personnelles | Mon marché futé';
const pageDescription = 'Découvrez comment Mon marché futé collecte, utilise, conserve et protège vos données personnelles, ainsi que vos droits concernant vos informations.';

export default function ProtectionDesDonneesPersonnelles() {
  return (
    <>
      <SeoMetadata
        title={pageTitle}
        description={pageDescription}
        canonicalPath="/protection-des-donnees-personnelles/"
      />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 font-serif text-3xl font-bold text-stone-800">
          Protection des données personnelles
        </h1>
        <div className="privacy-policy">
          <div className="privacy-policy-intro">
            <p>
              <strong>Mon marché futé attache une grande importance à la protection de vos données personnelles</strong> et au respect de votre vie privée.
            </p>
            <p>
              Cette page a pour objectif de vous informer, de manière claire et transparente, sur les données personnelles qui peuvent être collectées lorsque vous utilisez notre site, les finalités pour lesquelles elles sont traitées, les destinataires éventuels, la durée de conservation et les droits dont vous disposez.
            </p>
            <p>
              Cette politique peut évoluer en fonction du développement du service, des outils utilisés et de la réglementation applicable.
            </p>
          </div>

            <section aria-labelledby="policy-purpose">
              <h2 id="policy-purpose">1. Objet de cette politique</h2>
              <p>
                La présente politique de protection des données personnelles décrit la manière dont Mon marché futé collecte, utilise, conserve et protège les données personnelles des personnes qui visitent son site, s’y préinscrivent, le contactent ou utilisent ses services.
              </p>
              <p>
                Elle s’applique à l’ensemble des traitements réalisés par Mon marché futé dans le cadre de son site internet et de ses activités de communication.
              </p>
              <p>
                Elle ne concerne pas les sites internet de tiers accessibles depuis notre site, notamment les sites des producteurs, partenaires ou prestataires externes. Ces sites disposent de leurs propres politiques de confidentialité.
              </p>
            </section>

            <section aria-labelledby="controller">
              <h2 id="controller">2. Responsable du traitement</h2>
              <p>
                <strong>Mon marché futé est responsable du traitement</strong> des données personnelles collectées via ce site.
              </p>
              <p>
                Le responsable du traitement détermine les finalités et les moyens du traitement des données personnelles.
              </p>
              <p>
                Toute question relative à la protection des données personnelles peut être adressée à :<br />
                <a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a>
              </p>
            </section>

            <section aria-labelledby="data-collected">
              <h2 id="data-collected">3. Données personnelles collectées</h2>
              <p>Les données personnelles collectées dépendent de la manière dont vous utilisez le site.</p>

              <h3>3.1 Données de préinscription</h3>
              <p>
                Lorsque vous remplissez le formulaire de préinscription, nous collectons <strong>uniquement votre adresse e-mail</strong>.
              </p>
              <p>
                Cette information est utilisée afin de vous informer du lancement de Mon marché futé et de vous transmettre des informations relatives au service.
              </p>

              <h3>3.2 Données transmises via le formulaire de contact</h3>
              <p>
                Si vous utilisez le formulaire de contact ou nous écrivez directement par e-mail, nous pouvons collecter les informations suivantes :
              </p>
              <ul>
                <li>Votre <strong>nom</strong>, si vous choisissez de l’indiquer.</li>
                <li>Votre <strong>adresse e-mail</strong>.</li>
                <li>Le <strong>contenu de votre message</strong>.</li>
                <li>Toute information que vous décidez de nous transmettre volontairement.</li>
              </ul>
              <p>
                Nous vous invitons à ne pas transmettre d’informations sensibles qui ne sont pas nécessaires au traitement de votre demande.
              </p>

              <h3>3.3 Données liées à une future commande</h3>
              <p>
                Lorsque le service sera lancé, certaines informations pourront être collectées afin de permettre la passation et le suivi d’une commande, notamment :
              </p>
              <ul>
                <li><strong>Nom et prénom</strong>.</li>
                <li><strong>Adresse e-mail</strong>.</li>
                <li><strong>Numéro de téléphone</strong>, si nécessaire pour organiser le retrait ou vous contacter.</li>
                <li>Adresse de facturation ou de livraison, le cas échéant.</li>
                <li>Informations relatives aux produits commandés.</li>
                <li>Informations relatives au paiement, traitées par le prestataire de paiement concerné.</li>
                <li>Informations nécessaires à l’organisation du retrait.</li>
              </ul>
              <p>
                Ces données ne seront collectées que lorsqu’elles seront nécessaires à l’exécution de la commande et au bon fonctionnement du service.
              </p>

              <h3>3.4 Données techniques et de navigation</h3>
              <p>
                Lors de votre visite sur le site, certaines informations techniques peuvent être collectées, notamment :
              </p>
              <ul>
                <li><strong>Adresse IP</strong>.</li>
                <li><strong>Type de navigateur</strong>.</li>
                <li><strong>Type d’appareil</strong>.</li>
                <li><strong>Système d’exploitation</strong>.</li>
                <li><strong>Pages consultées</strong>.</li>
                <li><strong>Date et heure</strong> de consultation.</li>
                <li>Source de provenance de la visite.</li>
                <li>Informations relatives aux cookies et traceurs, selon vos préférences.</li>
              </ul>
              <p>
                Ces informations peuvent être utilisées afin d’assurer le bon fonctionnement du site, d’en mesurer l’audience et d’améliorer l’expérience utilisateur.
              </p>
            </section>

            <section aria-labelledby="purposes">
              <h2 id="purposes">4. Finalités du traitement</h2>
              <p>Vos données personnelles peuvent être utilisées pour les finalités suivantes :</p>

              <h3>4.1 Vous informer du lancement</h3>
              <p>
                <strong>Votre adresse e-mail</strong> peut être utilisée afin de vous informer de l’ouverture de Mon marché futé, de la mise en place des points de retrait, des produits disponibles et des modalités de fonctionnement du service.
              </p>

              <h3>4.2 Vous envoyer des informations</h3>
              <p>
                Si vous y avez consenti, votre adresse e-mail peut être utilisée afin de vous transmettre des informations sur :
              </p>
              <ul>
                <li>Le <strong>lancement du service</strong>.</li>
                <li>Les points de retrait.</li>
                <li>Les produits de saison.</li>
                <li>Les actualités de Mon marché futé.</li>
                <li>Les informations relatives aux producteurs partenaires.</li>
              </ul>
              <p><strong>Vous pouvez retirer votre consentement à tout moment.</strong></p>

              <h3>4.3 Répondre à vos demandes</h3>
              <p>
                Les informations transmises via le formulaire de contact ou par e-mail sont utilisées afin de répondre à vos questions, traiter vos demandes et assurer le suivi de nos échanges.
              </p>

              <h3>4.4 Gérer les commandes et les retraits</h3>
              <p>Une fois le service lancé, vos données peuvent être utilisées afin de :</p>
              <ul>
                <li>Créer et gérer votre compte, le cas échéant.</li>
                <li><strong>Traiter vos commandes</strong>.</li>
                <li><strong>Organiser le retrait</strong> de vos produits.</li>
                <li>Vous informer de la disponibilité de votre commande.</li>
                <li>Gérer les éventuels incidents, retards ou réclamations.</li>
                <li>Assurer le suivi client.</li>
              </ul>

              <h3>4.5 Améliorer le site</h3>
              <p>Les données techniques et de navigation peuvent être utilisées afin de :</p>
              <ul>
                <li><strong>Mesurer l’audience</strong> du site.</li>
                <li>Comprendre les pages les plus consultées.</li>
                <li>Détecter d’éventuels dysfonctionnements.</li>
                <li>Améliorer la navigation et l’expérience utilisateur.</li>
                <li>Adapter certains contenus ou fonctionnalités.</li>
              </ul>

              <h3>4.6 Respecter nos obligations légales</h3>
              <p>
                Vos données peuvent également être utilisées afin de respecter les obligations légales, comptables, fiscales ou administratives applicables.
              </p>
            </section>

            <section aria-labelledby="legal-bases">
              <h2 id="legal-bases">5. Bases légales du traitement</h2>
              <p>
                Le traitement de vos données repose sur les bases légales suivantes, selon la finalité concernée :
              </p>

              <h3>5.1 Consentement</h3>
              <p>
                Le traitement de votre adresse e-mail à des fins d’information, de préinscription ou d’envoi de communications repose sur votre consentement.
              </p>
              <p>
                Vous pouvez retirer votre consentement à tout moment, sans que cela affecte la licéité du traitement réalisé avant le retrait.
              </p>

              <h3>5.2 Exécution du contrat</h3>
              <p>
                Lorsque vous passez commande, le traitement de vos données est nécessaire à l’exécution du contrat conclu entre vous et Mon marché futé.
              </p>
              <p>
                Il peut s’agir du traitement de la commande, de l’organisation du retrait, de la communication relative à la commande ou de la gestion du service client.
              </p>

              <h3>5.3 Intérêt légitime</h3>
              <p>
                Certains traitements peuvent reposer sur notre intérêt légitime, notamment afin d’assurer la sécurité du site, d’améliorer son fonctionnement ou de prévenir les utilisations abusives.
              </p>
              <p>Ces traitements sont réalisés dans le respect de vos droits et libertés.</p>

              <h3>5.4 Obligation légale</h3>
              <p>
                Certains traitements peuvent être nécessaires au respect d’obligations légales, comptables, fiscales ou administratives.
              </p>
            </section>

            <section aria-labelledby="recipients">
              <h2 id="recipients">6. Destinataires des données</h2>
              <p>
                Vos données personnelles ne sont ni vendues ni cédées à des tiers à des fins commerciales.
              </p>
              <p>
                Elles peuvent être communiquées aux catégories de destinataires suivantes, uniquement lorsque cela est nécessaire :
              </p>

              <h3>6.1 Prestataires techniques</h3>
              <p>
                Nous pouvons faire appel à des prestataires techniques afin d’assurer le fonctionnement du site, notamment :
              </p>
              <ul>
                <li>Hébergement du site.</li>
                <li>Gestion du formulaire de préinscription.</li>
                <li>Envoi d’e-mails.</li>
                <li>Mesure d’audience.</li>
                <li>Sécurité informatique.</li>
                <li>Maintenance technique.</li>
                <li>Gestion des paiements, une fois le service lancé.</li>
              </ul>
              <p>
                Ces prestataires peuvent avoir accès à certaines données dans la limite de ce qui est nécessaire à l’exécution de leur mission.
              </p>

              <h3>6.2 Producteurs partenaires</h3>
              <p>
                Lorsque cela est nécessaire à l’organisation d’une commande ou à la préparation d’un retrait, certaines informations peuvent être transmises aux producteurs ou fournisseurs concernés.
              </p>
              <p>Ces transmissions seront limitées au strict nécessaire.</p>

              <h3>6.3 Autorités compétentes</h3>
              <p>
                Vos données peuvent être communiquées aux autorités compétentes, uniquement en cas d’obligation légale, de réquisition ou de demande conforme à la réglementation applicable.
              </p>
            </section>

            <section aria-labelledby="transfers">
              <h2 id="transfers">7. Transferts de données hors Union européenne</h2>
              <p>
                Certains prestataires techniques peuvent être établis hors de l’Union européenne.
              </p>
              <p>
                Dans ce cas, des mesures appropriées sont mises en œuvre afin d’assurer un niveau de protection suffisant de vos données, conformément à la réglementation applicable.
              </p>
              <p>
                Ces transferts ne sont réalisés que lorsque cela est nécessaire au fonctionnement du service ou à la fourniture d’un outil technique.
              </p>
            </section>

            <section aria-labelledby="retention">
              <h2 id="retention">8. Durée de conservation</h2>
              <p>
                Les données personnelles sont conservées pendant une durée limitée et nécessaire aux finalités pour lesquelles elles ont été collectées.
              </p>

              <h3>8.1 Données de préinscription</h3>
              <p>
                Les données de préinscription sont conservées jusqu’au lancement du service ou jusqu’à votre demande de suppression.
              </p>
              <p>
                Après le lancement, elles peuvent être conservées si vous devenez client, afin de permettre la gestion de votre compte et de vos commandes.
              </p>

              <h3>8.2 Données de contact</h3>
              <p>
                Les données transmises via le formulaire de contact sont conservées pendant la durée nécessaire au traitement de votre demande, puis supprimées ou anonymisées, sauf obligation légale contraire.
              </p>

              <h3>8.3 Données de commande</h3>
              <p>
                Une fois le service lancé, les données liées à une commande sont conservées pendant la durée nécessaire au traitement de la commande, au service client et au respect des obligations légales, comptables et fiscales applicables.
              </p>

              <h3>8.4 Données techniques</h3>
              <p>
                Les données techniques et de navigation sont conservées pendant une durée limitée, selon la finalité du traitement et les outils utilisés.
              </p>
            </section>

            <section aria-labelledby="security">
              <h2 id="security">9. Sécurité des données</h2>
              <p>
                Mon marché futé met en œuvre des mesures raisonnables afin de protéger vos données personnelles contre tout accès non autorisé, toute perte, toute altération ou toute utilisation abusive.
              </p>
              <p>Ces mesures peuvent inclure :</p>
              <ul>
                <li>Limiter l’accès aux données aux personnes autorisées.</li>
                <li>Utiliser des outils techniques adaptés.</li>
                <li>Mettre à jour les systèmes utilisés.</li>
                <li>Limiter la collecte aux données nécessaires.</li>
                <li>Sensibiliser les personnes ayant accès aux données.</li>
              </ul>
              <p>
                Aucun système n’est totalement inviolable. Nous vous invitons donc à utiliser un mot de passe unique et sécurisé, si un compte est créé sur le site.
              </p>
            </section>

            <section aria-labelledby="rights">
              <h2 id="rights">10. Vos droits</h2>
              <p>
                Conformément à la réglementation applicable en matière de protection des données personnelles, vous disposez des droits suivants :
              </p>

              <h3>10.1 Droit d’accès</h3>
              <p>Vous pouvez demander à accéder aux données personnelles que nous détenons à votre sujet.</p>

              <h3>10.2 Droit de rectification</h3>
              <p>Vous pouvez demander la rectification de données personnelles inexactes ou incomplètes.</p>

              <h3>10.3 Droit à l’effacement</h3>
              <p>
                Vous pouvez demander la suppression de vos données personnelles, dans les limites prévues par la réglementation applicable.
              </p>

              <h3>10.4 Droit à la limitation du traitement</h3>
              <p>
                Vous pouvez demander la limitation du traitement de vos données dans certains cas prévus par la réglementation.
              </p>

              <h3>10.5 Droit d’opposition</h3>
              <p>
                Vous pouvez vous opposer au traitement de vos données dans certains cas, notamment lorsque le traitement repose sur notre intérêt légitime.
              </p>

              <h3>10.6 Droit à la portabilité</h3>
              <p>
                Lorsque cela s’applique, vous pouvez demander la portabilité de vos données dans un format structuré, couramment utilisé et lisible par machine.
              </p>

              <h3>10.7 Droit de retirer votre consentement</h3>
              <p>
                Lorsque le traitement repose sur votre consentement, vous pouvez le retirer à tout moment.
              </p>
              <p>
                Le retrait du consentement ne remet pas en cause la licéité du traitement effectué avant ce retrait.
              </p>

              <h3>10.8 Droit d’introduire une réclamation</h3>
              <p>
                Vous pouvez introduire une réclamation auprès de la CNIL :{' '}
                <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">https://www.cnil.fr</a>
              </p>
            </section>

            <section aria-labelledby="exercise-rights">
              <h2 id="exercise-rights">11. Comment exercer vos droits</h2>
              <p>
                Pour exercer vos droits ou poser une question relative à la protection de vos données personnelles, vous pouvez nous écrire à :<br />
                <a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a>
              </p>
              <p>Afin de pouvoir traiter votre demande, nous pouvons vous demander de justifier votre identité.</p>
              <p>
                Nous nous engageons à vous répondre dans les meilleurs délais, dans le respect de la réglementation applicable.
              </p>
            </section>

            <section aria-labelledby="cookies">
              <h2 id="cookies">12. Cookies et traceurs</h2>
              <p>
                Notre site peut utiliser des cookies et des traceurs afin d’assurer son bon fonctionnement, de mesurer son audience et d’améliorer votre expérience.
              </p>
              <p>
                Les cookies strictement nécessaires au fonctionnement du site peuvent être utilisés sans consentement préalable.
              </p>
              <p>
                Les cookies de mesure d’audience, de personnalisation ou de publicité, lorsqu’ils sont utilisés, nécessitent votre consentement préalable.
              </p>
              <p>
                Vous pouvez gérer vos préférences à tout moment via l’onglet « Gérer le consentement analytique » présent dans le bandeau du bas.
              </p>
              <p>
                Pour en savoir plus sur les cookies susceptibles d’être utilisés sur le site, consultez notre page{' '}
                <Link to="/utilisation-des-cookies/">Utilisation des cookies</Link>.
              </p>
            </section>

            <section aria-labelledby="policy-changes">
              <h2 id="policy-changes">13. Modifications de cette politique</h2>
              <p>
                Cette politique peut être mise à jour afin de refléter l’évolution du service, des outils utilisés, des partenaires ou de la réglementation applicable.
              </p>
              <p>La date de dernière mise à jour sera indiquée en bas de page.</p>
              <p>
                Nous vous invitons à consulter régulièrement cette page afin de rester informé des éventuelles modifications.
              </p>
            </section>

            <section aria-labelledby="contact">
              <h2 id="contact">14. Contact</h2>
              <p>
                Pour toute question relative à la protection de vos données personnelles, vous pouvez nous contacter à :<br />
                <a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a>
              </p>
            </section>
            <p className="text-sm text-stone-500">Dernière mise à jour : 22 novembre 2026.</p>
        </div>
      </div>
    </>
  );
}
