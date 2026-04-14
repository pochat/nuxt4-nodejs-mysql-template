const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.post('/', async (req, res) => {
    try {
        // Destructure these values from the request
        const { name, country, street_address, city, state_province, postal_code, website } = req.body;

        // Validate inputs in the back end
        if (!name || !country || !street_address || !city || !state_province || !postal_code || !website ) {
            return res.status(400).json({ error: 'All organization fields are required' })
        }

        // Write to the database
        // Dont miss the comma at the end...?,?), <- this comma.
        const [result] = await db.query (
            'INSERT INTO organizations (name, country, street_address, city, state_province, postal_code, website) VALUES (?,?,?,?,?,?,?)',
            [name, country, street_address, city, state_province, postal_code, website]
        )

        // Return organization ID
        // organizationId can be named anything
        // insertId is built in from MySQL
        res.json({ success: true, organizationId: result.insertId})
    } catch (error) {
        res.status(500).json ({ error: error.message })
    }
});

module.exports = router;

