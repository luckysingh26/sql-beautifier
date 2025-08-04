const express = require('express');
const cors = require('cors');
const { format } = require('sql-formatter');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint for SQL formatting
app.post('/api/format', (req, res) => {
    try {
        const { sql, dialect = 'sql', uppercase = false, indent = '2', linesBetweenQueries = 2 } = req.body;
        
        if (!sql || typeof sql !== 'string') {
            return res.status(400).json({ error: 'SQL query is required' });
        }

        // Convert indent setting to actual indentation
        let indentString = '  '; // default 2 spaces
        if (indent === '4') {
            indentString = '    '; // 4 spaces
        } else if (indent === 'tab') {
            indentString = '\t'; // tab
        }

        const formattedSql = format(sql, {
            language: dialect,
            uppercase: uppercase,
            linesBetweenQueries: linesBetweenQueries,
            indent: indentString,
            keywordCase: uppercase ? 'upper' : 'lower'
        });

        res.json({ 
            formatted: formattedSql,
            original: sql,
            dialect: dialect,
            uppercase: uppercase
        });
    } catch (error) {
        console.error('SQL formatting error:', error);
        res.status(500).json({ 
            error: 'Failed to format SQL query',
            details: error.message 
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`SQL Beautifier server running on http://localhost:${PORT}`);
}); 