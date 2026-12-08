import { env } from '../../config/env.js';

export async function sendEmail(to, subject, html) {
  if (!to || !subject || !html) {
    throw new Error('Nedostaju obavezni podaci za slanje mejla.');
  }

  // Testni režim bez API ključa
  if (env.emailMode === 'mock') {
    console.log('[EMAIL MOCK]', {
      to,
      subject,
    });

    return {
      success: true,
      mode: 'mock',
    };
  }
  // Provera konfiguracije
  if (env.emailMode !== 'brevo') {
    throw new Error('Nepoznat režim slanja mejlova.');
  }
  if (!env.brevoApiKey || !env.emailFromAddress) {
    throw new Error('Brevo konfiguracija nije kompletna.');
  }
  // Slanje mejla putem Brevo API-ja
  const response = await fetch(
    'https://api.brevo.com/v3/smtp/email',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': env.brevoApiKey,
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: env.emailFromName,
          email: env.emailFromAddress,
        },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
    }
  );
  if (!response.ok) {
    throw new Error(
      `Slanje mejla nije uspelo. HTTP status: ${response.status}`
    );
  }
  const data = await response.json();
  return {
    success: true,
    mode: 'brevo',
    messageId: data.messageId,
  };
}
