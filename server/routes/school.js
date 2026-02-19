const express = require('express');
const { body, validationResult } = require('express-validator');
const School = require('../models/School');
const User = require('../models/User');
const { generateTenantId, generateSubdomain } = require('../utils/generateTenantId');
const { generateToken } = require('../utils/jwt');

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('phone').notEmpty(),
  body('address').notEmpty(),
  body('principalName').trim().notEmpty(),
  body('adminEmail').isEmail().normalizeEmail(),
  body('adminPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { name, email, phone, address, principalName, adminEmail, adminPassword } = req.body;
    
    const existingSchool = await School.findOne({ 
      $or: [{ email }, { subdomain: generateSubdomain(name) }] 
    });
    
    if (existingSchool) {
      return res.status(400).json({ error: 'School already exists' });
    }
    
    let subdomain = generateSubdomain(name);
    let counter = 1;
    
    while (await School.findOne({ subdomain })) {
      subdomain = `${generateSubdomain(name)}-${counter}`;
      counter++;
    }
    
    const tenantId = generateTenantId();
    
    const school = new School({
      name,
      email,
      phone,
      address,
      principalName,
      subdomain,
      tenantId
    });
    
    await school.save();
    
    const adminUser = new User({
      tenantId,
      email: adminEmail,
      password: adminPassword,
      name: principalName,
      role: 'school_admin',
      schoolId: school._id
    });
    
    await adminUser.save();
    
    const token = generateToken(adminUser._id);
    
    res.status(201).json({
      message: 'School registered successfully',
      school: {
        id: school._id,
        name: school.name,
        subdomain: school.subdomain,
        tenantId: school.tenantId
      },
      admin: {
        id: adminUser._id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: 'School registration failed', details: error.message });
  }
});

router.get('/info', async (req, res) => {
  try {
    const tenantId = req.headers['x-tenant-id'];
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID required' });
    }
    
    const school = await School.findOne({ tenantId });
    if (!school) {
      return res.status(404).json({ error: 'School not found' });
    }
    
    res.json({ school });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch school info', details: error.message });
  }
});

module.exports = router;
