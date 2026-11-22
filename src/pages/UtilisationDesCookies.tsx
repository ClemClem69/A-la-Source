import SeoMetadata from '../components/SeoMetadata';

const pageTitle = 'Utilisation des cookies | Mon marché futé';
const pageDescription = 'Comprenez ce qu’est un cookie, lesquels peuvent être utilisés sur Mon marché futé et comment gérer votre consentement à la mesure d’audience.';

export default function UtilisationDesCookies() {
  return (
    <>
      <SeoMetadata
        title={pageTitle}
        description={pageDescription}
        canonicalPath="/utilisation-des-cookies/"
      />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 font-serif text-3xl font-bold text-stone-800">
          Utilisation des cookies
        </h1>
        <div className="privacy-policy">
          <div className="privacy-policy-intro">
            <p>
              Cette page vous explique ce qu’est un cookie, les traceurs susceptibles d’être utilisés sur Mon marché futé et la manière de gérer votre choix.
            </p>
          </div>

          <section aria-labelledby="cookie-definition">
            <h2 id="cookie-definition">Qu’est-ce qu’un cookie ?</h2>
            <p>
              Un cookie est un petit fichier enregistré par un site dans le navigateur de votre appareil. Il peut permettre au site de reconnaître ce navigateur ou de mémoriser certaines informations lors de votre navigation.
            </p>
            <p>
              Des technologies similaires peuvent enregistrer des informations dans le navigateur sans être des cookies. C’est le cas du stockage local (<em>localStorage</em>), utilisé par le site pour mémoriser votre choix concernant la mesure d’audience.
            </p>
          </section>

          <section aria-labelledby="cookies-used">
            <h2 id="cookies-used">Cookies et technologies utilisés</h2>
            <h3>Enregistrement de votre choix</h3>
            <p>
              Le site mémorise votre réponse (« accepté » ou « refusé ») dans le stockage local de votre navigateur, sous la clé <code>mmf-analytics-consent</code>. Cette information n’est pas un cookie. Elle reste enregistrée jusqu’à ce que vous l’effaciez dans votre navigateur ou que vous supprimiez les données du site.
            </p>

            <h3>Mesure d’audience avec Google Analytics 4</h3>
            <p>
              Si vous acceptez la mesure d’audience, le site charge Google Analytics 4 (GA4). Selon la configuration du service, GA4 peut utiliser des cookies analytiques tels que <code>_ga</code> et <code>_ga_9X06PB2MDB</code>, afin de distinguer un navigateur et d’établir des statistiques de fréquentation.
            </p>
            <p>
              Le code applicatif ne crée pas directement de cookies pour mémoriser votre consentement. La configuration applicative examinée n’identifie pas d’autres cookies ; les services tiers ou l’hébergement peuvent toutefois relever de configurations distinctes.
            </p>
          </section>

          <section aria-labelledby="ga4-purpose">
            <h2 id="ga4-purpose">À quoi sert GA4 ?</h2>
            <p>
              GA4 sert à mesurer la fréquentation et certains parcours de navigation. Le site lui transmet notamment des événements correspondant aux pages consultées, aux clics sur certains boutons de préinscription et aux préinscriptions réussies.
            </p>
            <p>
              Les événements personnalisés envoyés par le code du site ne contiennent pas l’adresse e-mail saisie dans le formulaire. GA4 peut toutefois traiter des informations techniques et de navigation selon sa propre configuration. Ces mesures ne sont pas destinées à identifier directement les visiteurs.
            </p>
          </section>

          <section aria-labelledby="consent-choice">
            <h2 id="consent-choice">Votre choix et sa modification</h2>
            <p>
              Le script de mesure d’audience n’est chargé qu’après votre acceptation. Si vous refusez, il n’est pas chargé. Vous pouvez modifier votre choix à tout moment avec le bouton « Gérer le consentement analytique » situé dans le pied de page.
            </p>
            <p>
              Vous pouvez également supprimer les cookies ou les données locales depuis les réglages de votre navigateur. Si vous effacez le stockage local du site, votre choix de consentement ne sera plus mémorisé et le bandeau pourra s’afficher de nouveau.
            </p>
          </section>

          <section aria-labelledby="contact">
            <h2 id="contact">Contact</h2>
            <p>
              Pour toute question relative aux cookies ou à la mesure d’audience, vous pouvez nous écrire à :<br />
              <a href="mailto:contact@monmarchefute.com">contact@monmarchefute.com</a>
            </p>
          </section>

          <p className="text-sm text-stone-500">Dernière mise à jour : 22 novembre 2026.</p>
        </div>
      </div>
    </>
  );
}
