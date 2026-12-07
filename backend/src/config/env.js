import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Nedostaje promenljiva okruženja: ${name} (vidi .env.example)`);
  return value;
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  isProduction: process.env.NODE_ENV === 'production',

  // Email notifikacije
  emailMode: process.env.EMAIL_MODE || 'mock',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  emailFromName: process.env.EMAIL_FROM_NAME || 'Biblioteka',
  emailFromAddress: process.env.EMAIL_FROM_ADDRESS || '',
};

