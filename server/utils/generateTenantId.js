const crypto = require('crypto');

const generateTenantId = () => {
  return crypto.randomBytes(16).toString('hex');
};

const generateSubdomain = (schoolName) => {
  return schoolName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 30)
    .replace(/^-+|-+$/g, '');
};

module.exports = { generateTenantId, generateSubdomain };
