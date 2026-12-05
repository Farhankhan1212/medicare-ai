// Base URL of the Express API, INCLUDING the /api/v1 prefix, e.g.
//   https://your-backend.vercel.app/api/v1
// Set it with REACT_APP_API_BASE_URL (CRA reads it at BUILD time, so redeploy after changing it).
const raw = (process.env.REACT_APP_API_BASE_URL || '').trim().replace(/\/+$/, '');

const LOCAL_DEFAULT = 'http://localhost:5000/api/v1';

export const getBaseUrl = () => {
    if (raw) return raw;
    if (process.env.NODE_ENV !== 'production') return LOCAL_DEFAULT;
    // eslint-disable-next-line no-console
    console.error('REACT_APP_API_BASE_URL is not set - API calls will fail. Set it in the Vercel project and redeploy.');
    return '';
};
