import dotenv from 'dotenv';

dotenv.config();

interface Environment {
  nodeEnv: string;
  port: number;
  apiVersion: string;
  
  // Database
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUser: string;
  dbPassword: string;
  
  // JWT
  jwtSecret: string;
  jwtExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;
  
  // OAuth
  googleClientId: string;
  googleClientSecret: string;
  googleCallbackUrl: string;
  facebookAppId: string;
  facebookAppSecret: string;
  facebookCallbackUrl: string;
  
  // Email
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  emailFrom: string;
  
  // Cloudinary
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
  
  // URLs
  frontendUrl: string;
  mobileScheme: string;
  
  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is required`);
  }
  return value;
};

export const environment: Environment = {
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  port: parseInt(getEnvVar('PORT', '3000'), 10),
  apiVersion: getEnvVar('API_VERSION', 'v1'),
  
  // Database
  dbHost: getEnvVar('DB_HOST', 'localhost'),
  dbPort: parseInt(getEnvVar('DB_PORT', '5432'), 10),
  dbName: getEnvVar('DB_NAME', 'community_events'),
  dbUser: getEnvVar('DB_USER', 'postgres'),
  dbPassword: getEnvVar('DB_PASSWORD', ''),
  
  // JWT
  jwtSecret: getEnvVar('JWT_SECRET', 'dev-secret-key'),
  jwtExpiresIn: getEnvVar('JWT_EXPIRES_IN', '7d'),
  jwtRefreshSecret: getEnvVar('JWT_REFRESH_SECRET', 'dev-refresh-secret'),
  jwtRefreshExpiresIn: getEnvVar('JWT_REFRESH_EXPIRES_IN', '30d'),
  
  // OAuth
  googleClientId: getEnvVar('GOOGLE_CLIENT_ID', ''),
  googleClientSecret: getEnvVar('GOOGLE_CLIENT_SECRET', ''),
  googleCallbackUrl: getEnvVar('GOOGLE_CALLBACK_URL', ''),
  facebookAppId: getEnvVar('FACEBOOK_APP_ID', ''),
  facebookAppSecret: getEnvVar('FACEBOOK_APP_SECRET', ''),
  facebookCallbackUrl: getEnvVar('FACEBOOK_CALLBACK_URL', ''),
  
  // Email
  smtpHost: getEnvVar('SMTP_HOST', 'smtp.gmail.com'),
  smtpPort: parseInt(getEnvVar('SMTP_PORT', '587'), 10),
  smtpUser: getEnvVar('SMTP_USER', ''),
  smtpPassword: getEnvVar('SMTP_PASSWORD', ''),
  emailFrom: getEnvVar('EMAIL_FROM', 'noreply@communityevents.com'),
  
  // Cloudinary
  cloudinaryCloudName: getEnvVar('CLOUDINARY_CLOUD_NAME', ''),
  cloudinaryApiKey: getEnvVar('CLOUDINARY_API_KEY', ''),
  cloudinaryApiSecret: getEnvVar('CLOUDINARY_API_SECRET', ''),
  
  // URLs
  frontendUrl: getEnvVar('FRONTEND_URL', 'http://localhost:8080'),
  mobileScheme: getEnvVar('MOBILE_SCHEME', 'communityevents://'),
  
  // Rate Limiting
  rateLimitWindowMs: parseInt(getEnvVar('RATE_LIMIT_WINDOW_MS', '900000'), 10),
  rateLimitMaxRequests: parseInt(getEnvVar('RATE_LIMIT_MAX_REQUESTS', '100'), 10)
};