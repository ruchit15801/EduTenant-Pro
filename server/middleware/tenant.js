const School = require('../models/School');

const getTenantFromSubdomain = async (req, res, next) => {
  try {
    const host = req.headers.host || req.headers['x-forwarded-host'];
    const subdomain = host ? host.split('.')[0] : null;
    
    if (!subdomain || subdomain === 'www' || subdomain === 'localhost' || subdomain.includes(':')) {
      return res.status(400).json({ error: 'Invalid subdomain' });
    }
    
    const school = await School.findOne({ subdomain: subdomain.toLowerCase() });
    
    if (!school || !school.isActive) {
      return res.status(404).json({ error: 'School not found or inactive' });
    }
    
    req.tenantId = school.tenantId;
    req.schoolId = school._id;
    req.school = school;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Tenant resolution failed', details: error.message });
  }
};

const getTenantFromHeader = async (req, res, next) => {
  try {
    const tenantId = req.headers['x-tenant-id'];
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID required' });
    }
    
    const school = await School.findOne({ tenantId });
    
    if (!school || !school.isActive) {
      return res.status(404).json({ error: 'School not found or inactive' });
    }
    
    req.tenantId = tenantId;
    req.schoolId = school._id;
    req.school = school;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Tenant resolution failed', details: error.message });
  }
};

module.exports = { getTenantFromSubdomain, getTenantFromHeader };
