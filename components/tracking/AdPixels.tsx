import Script from 'next/script';
import { GOOGLE_ADS_ID, META_PIXEL_ID } from '@/lib/tracking';

/**
 * Pixel de Meta y etiqueta de Google Ads, respetando el consentimiento.
 *
 * - Google: Consent Mode v2 con todo DENEGADO por defecto en EEE, Reino Unido
 *   y Suiza. El aviso de cookies de Google (Privacidad y mensajes de AdSense)
 *   actualiza el consentimiento solo cuando el usuario acepta.
 * - Meta: arranca en `consent revoke` y se concede cuando el CMP (TCF) dice
 *   que el RGPD no aplica a este visitante o que aceptó el propósito 1
 *   (guardar/leer cookies). Si no hay CMP, se mira la zona horaria: en Europa
 *   se queda revocado.
 *
 * Sin IDs en el entorno no se renderiza nada.
 */
const EEA_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
];

export function AdPixels() {
  if (!META_PIXEL_ID && !GOOGLE_ADS_ID) return null;

  const pixelId = JSON.stringify(META_PIXEL_ID);
  const adsId = JSON.stringify(GOOGLE_ADS_ID);

  return (
    <>
      {GOOGLE_ADS_ID && (
        <>
          <Script id="gads-consent" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(EEA_REGIONS)},wait_for_update:500});
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
gtag('js',new Date());gtag('config',${adsId});`}
          </Script>
          <Script
            id="gads-lib"
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GOOGLE_ADS_ID)}`}
          />
        </>
      )}
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('consent','revoke');fbq('init',${pixelId});fbq('track','PageView');
(function(){var done=false;function grant(){if(done)return;done=true;fbq('consent','grant');}
var tries=0;(function wait(){if(typeof window.__tcfapi==='function'){window.__tcfapi('addEventListener',2,function(d,ok){if(!ok||!d)return;
if(d.gdprApplies===false){grant();return;}
if((d.eventStatus==='tcloaded'||d.eventStatus==='useractioncomplete')&&d.purpose&&d.purpose.consents&&d.purpose.consents[1])grant();});return;}
if(++tries<30){setTimeout(wait,100);return;}
var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
if(tz.indexOf('Europe/')!==0)grant();})();})();`}
        </Script>
      )}
    </>
  );
}
