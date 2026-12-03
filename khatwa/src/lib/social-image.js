import { DEPLOY } from './deploy-target.js';

const siteUrl = DEPLOY.seoOrigin + DEPLOY.seoBase;
// Keep the Organization logo independent of sharing artwork.
export const LOGO_IMAGE = { path: 'images/khatwa-logo.png', url: siteUrl + 'images/khatwa-logo.png', width: 4167, height: 1048 };
// User-selected artwork, copied byte-for-byte. No resizing or re-encoding.
const imagePath = 'images/khatwa-sharing-v1.webp';
export const SOCIAL_IMAGE = { path: imagePath, url: siteUrl + imagePath, width: 866, height: 455, type: 'image/webp' };
export const socialImageAlt = language => language === 'ar'
    ? 'خطوة للتصميمات — شريك إبداعي يفهم عالمك الهندسي. بروفايلات الشركات والعروض التقديمية والمواقع الإلكترونية.'
    : 'Khatwa Designs — your creative partner in engineering. Arabic artwork with a building, company profiles, presentations and websites.';
