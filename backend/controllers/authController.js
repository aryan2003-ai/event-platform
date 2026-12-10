const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, phone, password, description } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    const existingOrg = await Organization.findOne({ email: email.toLowerCase() });
    if (existingOrg) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const logoPath = req.file ? `/uploads/${req.file.filename}` : '';

    const org = await Organization.create({
      name,
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      logo: logoPath,
      description: description || '',
    });

    const token = generateToken(org._id);

    res.status(201).json({
      token,
      organization: {
        _id: org._id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logo: org.logo,
        description: org.description,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const org = await Organization.findOne({ email: email.toLowerCase() });
    if (!org) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, org.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(org._id);

    res.json({
      token,
      organization: {
        _id: org._id,
        name: org.name,
        email: org.email,
        phone: org.phone,
        logo: org.logo,
        description: org.description,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login.' });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ organization: req.org });
};

module.exports = { register, login, getMe };
