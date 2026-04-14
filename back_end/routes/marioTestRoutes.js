const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST

// GET
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * from mario_test");
        res.json({success: true, rows})
    }   catch (err) {
        res.status(500).json({ success: false, error: err.message})
    }
});

router.get('/selectorg', async (req, res) =>  {
  try {
    const [rows] = await db.query("SELECT * from organizations");
    res.json({success: true, rows})
  }   catch (err) {
    res.status(500).json({ success: false, error: err.message})
  }
  res.send(rows)
})

router.post('/postorg', async (req, res) => {
  try { 
    await db.query(
    'INSERT INTO organizations (name, country, street_address, city, state_province, postal_code, website) VALUES (?,?,?,?,?,?,?)',
    ['vanas', 'ca', 'silever', 'burnaby', 'british columbia', '111', 'www.vanas.ca']
    );
    res.status(201).json({ message: 'Org saved'})
    
  } catch (err) {
    res.status(400).json({success: false, error: err.message})
    
  }
})


router.post('/postorgnuxt', async (req, res) => {
  try { 

    const {name, country, street_address, city, state_province, postal_code, website } = req.body;

    await db.query(
    'INSERT INTO organizations (name, country, street_address, city, state_province, postal_code, website) VALUES (?,?,?,?,?,?,?)',
    [name, country, street_address, city, state_province, postal_code, website]
    );
    res.status(201).json({ message: 'Org saved'})
    
  } catch (err) {
    res.status(400).json({success: false, error: err.message})
    
  }
})


module.exports = router;