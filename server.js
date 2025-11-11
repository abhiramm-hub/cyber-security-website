// server.js - Backend Node.js Server for Cyber Security News

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Enable CORS for frontend requests
app.use(express.json());
app.use(express.static('.')); // Serve static files from current directory

// News API Configuration
// Get your free API key from: https://newsapi.org/
const NEWS_API_KEY = process.env.NEWS_API_KEY || 'a2cb09e91c0845a5a5c453d9468709ca';
const NEWS_API_URL = 'https://newsapi.org/v2/everything';

// Cache for news data (to reduce API calls)
let newsCache = {
    data: null,
    timestamp: null,
    cacheDuration: 30 * 60 * 1000 // 30 minutes in milliseconds
};

// Root route - serve the HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'main.html'));
});

// API endpoint to fetch cyber security news
app.get('/api/news', async (req, res) => {
    try {
        // Check if we have cached data that's still valid
        const now = Date.now();
        if (newsCache.data && newsCache.timestamp && 
            (now - newsCache.timestamp) < newsCache.cacheDuration) {
            console.log('✅ Returning cached news data');
            return res.json(newsCache.data);
        }

        console.log('🔍 Fetching fresh news from News API...');

        // Fetch news from News API
        const response = await axios.get(NEWS_API_URL, {
            params: {
                q: 'cybersecurity OR "cyber security" OR "data breach" OR hacking OR malware',
                sortBy: 'publishedAt',
                language: 'en',
                pageSize: 10,
                apiKey: NEWS_API_KEY
            }
        });

        // Check if API returned valid data
        if (response.data && response.data.articles) {
            // Filter and clean articles
            const articles = response.data.articles
                .filter(article => 
                    article.title && 
                    article.description && 
                    article.url &&
                    article.title !== '[Removed]'
                )
                .map(article => ({
                    title: article.title,
                    description: article.description,
                    url: article.url,
                    publishedAt: article.publishedAt,
                    source: {
                        name: article.source.name
                    },
                    urlToImage: article.urlToImage
                }));

            // Update cache
            newsCache.data = { articles };
            newsCache.timestamp = now;

            console.log(`✅ Successfully fetched ${articles.length} news articles`);
            res.json({ articles });
        } else {
            throw new Error('Invalid response from News API');
        }

    } catch (error) {
        console.error('❌ Error fetching news:', error.message);

        // If we have cached data, return it even if expired
        if (newsCache.data) {
            console.log('⚠️ Returning expired cached data due to error');
            return res.json(newsCache.data);
        }

        // Return fallback mock data if API fails and no cache exists
        const fallbackArticles = getFallbackNews();
        res.json({ articles: fallbackArticles });
    }
});

// Fallback news data (in case API fails)
function getFallbackNews() {
    return [
        {
            title: "Major Ransomware Attack Targets Healthcare Sector",
            description: "A sophisticated ransomware campaign has affected multiple healthcare institutions, highlighting the urgent need for improved cybersecurity measures in critical infrastructure.",
            url: "https://example.com/news1",
            publishedAt: new Date().toISOString(),
            source: { name: "Cyber Security Today" }
        },
        {
            title: "New Zero-Day Vulnerability Discovered in Popular Software",
            description: "Security researchers have identified a critical zero-day vulnerability that could affect millions of users worldwide. Patches are being developed urgently.",
            url: "https://example.com/news2",
            publishedAt: new Date(Date.now() - 86400000).toISOString(),
            source: { name: "Tech Security News" }
        },
        {
            title: "AI-Powered Threat Detection Shows Promise",
            description: "Latest developments in artificial intelligence are revolutionizing how organizations detect and respond to cyber threats in real-time.",
            url: "https://example.com/news3",
            publishedAt: new Date(Date.now() - 172800000).toISOString(),
            source: { name: "Innovation in Security" }
        },
        {
            title: "Phishing Attacks Increase by 40% This Quarter",
            description: "Cybercriminals are becoming more sophisticated with social engineering tactics, leading to a significant rise in successful phishing attempts.",
            url: "https://example.com/news4",
            publishedAt: new Date(Date.now() - 259200000).toISOString(),
            source: { name: "Threat Intelligence Weekly" }
        },
        {
            title: "New Regulations for Data Privacy Take Effect",
            description: "Organizations worldwide must now comply with stricter data protection regulations designed to enhance user privacy and security.",
            url: "https://example.com/news5",
            publishedAt: new Date(Date.now() - 345600000).toISOString(),
            source: { name: "Compliance & Security" }
        }
    ];
}

// API endpoint to get server status
app.get('/api/status', (req, res) => {
    res.json({
        status: 'online',
        message: 'Cyber Security News API is running',
        timestamp: new Date().toISOString(),
        cacheStatus: newsCache.data ? 'active' : 'empty'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: err.message
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║   🛡️  CYBER SECURITY NEWS SERVER          ║
║   ✅ Server is running on port ${PORT}       ║
║   🌐 Open: http://localhost:${PORT}         ║
║   📡 API: http://localhost:${PORT}/api/news ║
╚════════════════════════════════════════════╝
    `);
    
    // Display API key status
    if (NEWS_API_KEY === 'YOUR_API_KEY_HERE') {
        console.log(`
⚠️  WARNING: Using fallback news data
📝 To use real news, get a free API key from: https://newsapi.org/
   Then set it in server.js or as environment variable: NEWS_API_KEY
        `);
    } else {
        console.log('✅ News API key configured successfully\n');
    }
});