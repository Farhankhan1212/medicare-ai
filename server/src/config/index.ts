
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const stripSlash = (u?: string) => (u || '').trim().replace(/\/+$/, '');

const clientUrl = stripSlash(
    process.env.NODE_ENV === "development"
        ? process.env.CLIENT_LOCAL_URL
        : process.env.CLIENT_URL
);

export default {
    env: process.env.NODE_ENV,
    port: Number(process.env.PORT) || 5000,
    default_doctor_pass: process.env.DOCTOR_PASS,
    clientUrl: clientUrl,

    jwt: {
        secret: process.env.JWT_SECRET,
        // accepts either spelling of the variable; jwt.sign() throws if expiresIn is undefined
        JWT_EXPIRES_IN: process.env.JWT_EXPIRED_IN || process.env.JWT_EXPIRES_IN || '7d',
        refresh_secret: process.env.JWT_REFRESH_SECRET,
    },

    cloudinary: {
        name: process.env.CLOUD_NAME,
        key: process.env.API_KEY,
        secret: process.env.API_SECRET
    },

    emailPass: process.env.EMAIL_PASS,
    adminEmail: process.env.ADMIN_EMAIL,
    gmail_app_Email: process.env.GMAIL_APP_EMAIL,
    defaultAdminDoctor: process.env.DEFULT_ADMIN_DOCTOR,
    backendLiveUrl: process.env.BACKEND_LIVE_URL,
    backendLocalUrl: process.env.BACKEND_LOCAL_URL
};
