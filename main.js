// main.js - Frontend JavaScript for Cyber Security Website

// Global variables
let newsData = [];
let currentSlide = 0;
let autoPlayInterval;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeWebsite();
    fetchNews();
    setupEventListeners();
});

// Initialize website features
function initializeWebsite() {
    console.log('🛡️ Cyber Security Website Initialized');
    
    // Add smooth scroll behavior for hero section
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            document.querySelector('.what-is-cyber').scrollIntoView({ 
                behavior: 'smooth' 
            });
        });
    }

    // Add animation on scroll for branch cards
    observeElements();
}

// Fetch news from backend API
async function fetchNews() {
    const newsContainer = document.getElementById('newsContainer');
    
    try {
        // Show loading state
        newsContainer.innerHTML = '<div class="loading-spinner">Loading latest cyber security news...</div>';
        
        // Fetch from backend API
        const response = await fetch('http://localhost:3000/api/news');
        
        if (!response.ok) {
            throw new Error('Failed to fetch news');
        }
        
        const data = await response.json();
        newsData = data.articles || [];
        
        if (newsData.length === 0) {
            displayNoNews();
            return;
        }
        
        // Display news
        displayNews();
        createDots();
        startAutoPlay();
        
    } catch (error) {
        console.error('Error fetching news:', error);
        displayErrorMessage();
    }
}

// Display news items
function displayNews() {
    const newsContainer = document.getElementById('newsContainer');
    newsContainer.innerHTML = '';
    
    newsData.forEach((article, index) => {
        const newsItem = createNewsItem(article, index);
        newsContainer.appendChild(newsItem);
    });
    
    // Show first slide
    showSlide(0);
}

// Create individual news item element
function createNewsItem(article, index) {
    const newsItem = document.createElement('div');
    newsItem.className = 'news-item';
    newsItem.dataset.index = index;
    
    // Format date
    const date = new Date(article.publishedAt);
    const formattedDate = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Truncate description if too long
    const description = article.description 
        ? (article.description.length > 250 
            ? article.description.substring(0, 250) + '...' 
            : article.description)
        : 'Click to read more about this cyber security news.';
    
    newsItem.innerHTML = `
        <h3>${article.title}</h3>
        <div class="news-meta">
            <span>📅 ${formattedDate}</span>
            <span>📰 ${article.source.name || 'Cyber Security News'}</span>
        </div>
        <p>${description}</p>
        <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="news-link">
            Read Full Article →
        </a>
    `;
    
    return newsItem;
}

// Show specific slide
function showSlide(index) {
    const newsItems = document.querySelectorAll('.news-item');
    const dots = document.querySelectorAll('.dot');
    
    // Hide all slides
    newsItems.forEach(item => {
        item.classList.remove('active');
    });
    
    // Remove active from all dots
    dots.forEach(dot => {
        dot.classList.remove('active');
    });
    
    // Show current slide
    if (newsItems[index]) {
        newsItems[index].classList.add('active');
        currentSlide = index;
    }
    
    // Activate current dot
    if (dots[index]) {
        dots[index].classList.add('active');
    }
    
    // Update button states
    updateButtons();
}

// Create navigation dots
function createDots() {
    const dotsContainer = document.getElementById('sliderDots');
    dotsContainer.innerHTML = '';
    
    newsData.forEach((_, index) => {
        const dot = document.createElement('span');
        dot.className = 'dot';
        dot.addEventListener('click', () => {
            showSlide(index);
            resetAutoPlay();
        });
        dotsContainer.appendChild(dot);
    });
}

// Navigate to next slide
function nextSlide() {
    const nextIndex = (currentSlide + 1) % newsData.length;
    showSlide(nextIndex);
}

// Navigate to previous slide
function prevSlide() {
    const prevIndex = (currentSlide - 1 + newsData.length) % newsData.length;
    showSlide(prevIndex);
}

// Update button disabled states
function updateButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    // Enable all buttons (circular navigation)
    prevBtn.disabled = false;
    nextBtn.disabled = false;
}

// Setup event listeners
function setupEventListeners() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });
    }
    
    // Pause autoplay on hover
    const newsContainer = document.getElementById('newsContainer');
    if (newsContainer) {
        newsContainer.addEventListener('mouseenter', stopAutoPlay);
        newsContainer.addEventListener('mouseleave', startAutoPlay);
    }
}

// Auto-play functionality
function startAutoPlay() {
    if (newsData.length > 1) {
        autoPlayInterval = setInterval(() => {
            nextSlide();
        }, 5000); // Change slide every 5 seconds
    }
}

function stopAutoPlay() {
    if (autoPlayInterval) {
        clearInterval(autoPlayInterval);
    }
}

function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
}

// Display error message
function displayErrorMessage() {
    const newsContainer = document.getElementById('newsContainer');
    newsContainer.innerHTML = `
        <div class="news-item active">
            <h3>⚠️ Unable to Load News</h3>
            <p style="color: var(--gray-text);">
                We're having trouble fetching the latest cyber security news. 
                Please make sure the backend server is running on port 3000.
            </p>
            <button class="news-link" onclick="fetchNews()" style="cursor: pointer; border: none;">
                🔄 Try Again
            </button>
        </div>
    `;
    
    // Hide navigation controls
    document.querySelector('.slider-controls').style.display = 'none';
}

// Display no news message
function displayNoNews() {
    const newsContainer = document.getElementById('newsContainer');
    newsContainer.innerHTML = `
        <div class="news-item active">
            <h3>📰 No News Available</h3>
            <p style="color: var(--gray-text);">
                No cyber security news articles are currently available. 
                Please check back later!
            </p>
        </div>
    `;
    
    // Hide navigation controls
    document.querySelector('.slider-controls').style.display = 'none';
}

// Intersection Observer for scroll animations
function observeElements() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe branch cards
    const branchCards = document.querySelectorAll('.branch-card');
    branchCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        observer.observe(card);
    });
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    stopAutoPlay();
});