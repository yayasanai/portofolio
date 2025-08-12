// DOM Elements
const navbar = document.querySelector('.navbar');
const menuBtn = document.querySelector('.hamburger');
const navigation = document.querySelector('.nav-menu');
const filterButtons = document.querySelectorAll('.filter-btn');
const productsGrid = document.getElementById('products-grid');
const productModal = document.getElementById('product-modal');
const modalImage = document.getElementById('modal-image');
const modalTitle = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
const modalClose = productModal.querySelector('.close');
const loadingElement = document.getElementById('loading');
const salesContacts = document.getElementById('sales-contacts');

// Handle scroll effects for navbar and hero background
const heroBackground = document.querySelector('.hero-background');
const hero = document.querySelector('.hero');
let lastScrollY = window.scrollY;
let ticking = false;

window.addEventListener('scroll', () => {
    lastScrollY = window.scrollY;
    if (!ticking) {
        window.requestAnimationFrame(() => {
            // Navbar effect
            if (lastScrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }

            // Hero parallax effect
            if (hero && heroBackground) {
                const heroRect = hero.getBoundingClientRect();
                const heroVisible = heroRect.bottom > 0;
                
                if (heroVisible) {
                    const scrollProgress = 1 - (heroRect.bottom / (window.innerHeight + heroRect.height));
                    const scale = 1 + (0.2 * Math.max(0, Math.min(1, scrollProgress)));
                    heroBackground.style.transform = `scale(${scale})`;
                }
            }

            ticking = false;
        });
        ticking = true;
    }
});

// Initialize navigation functionality
function initNavigation() {
    // Toggle mobile menu
    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        navigation.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            navigation.classList.remove('active');
        });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Supabase Configuration
const SUPABASE_URL = 'https://pghxfzcfbajtqpusjshl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBnaHhmemNmYmFqdHFwdXNqc2hsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5ODA3NDQsImV4cCI6MjA3MDU1Njc0NH0.CE8kkiLkRujscpd_mInLYTF_EVJuR1yblehJGLvb-g0';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Initialize real-time subscriptions when the client is ready
let productSubscription;
supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        productSubscription = initProductSubscription();
    } else if (event === 'SIGNED_OUT') {
        productSubscription?.unsubscribe();
    }
});

// Backup sample data in case database is not accessible
const sampleProducts = [
    {
        id: 1,
        name: 'Jendela UPVC Premium',
        category: 'window',
        description: 'Jendela UPVC dengan kaca double glass untuk efisiensi energi maksimal',
        image_url: 'https://via.placeholder.com/300x250/2563eb/ffffff?text=Jendela+Premium'
    },
    {
        id: 2,
        name: 'Pintu UPVC Modern',
        category: 'door',
        description: 'Pintu UPVC dengan desain modern dan keamanan tinggi',
        image_url: 'https://via.placeholder.com/300x250/1e40af/ffffff?text=Pintu+Modern'
    },
    {
        id: 3,
        name: 'Sliding Door UPVC',
        category: 'sliding',
        description: 'Pintu geser UPVC untuk ruang yang efisien dan elegan',
        image_url: 'https://via.placeholder.com/300x250/f59e0b/ffffff?text=Sliding+Door'
    },
    {
        id: 4,
        name: 'French Door UPVC',
        category: 'door',
        description: 'Pintu French style dengan kaca besar untuk pencahayaan optimal',
        image_url: 'https://via.placeholder.com/300x250/1e40af/ffffff?text=French+Door'
    }
];

// Filter products functionality
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        button.classList.add('active');
        
        const filter = button.getAttribute('data-filter');
        filterProducts(filter);
    });
});

function filterProducts(category) {
    const products = document.querySelectorAll('.product-card');
    products.forEach(product => {
        if (category === 'all' || product.getAttribute('data-category') === category) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
}

// Initialize modal functionality
function initModal() {
    modalClose.addEventListener('click', () => {
        productModal.classList.remove('active');
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === productModal) {
            productModal.classList.remove('active');
        }
    });
}

// Modal functionality
function showProductModal(product) {
    modalImage.src = product.image_url;
    modalImage.alt = product.name;
    modalTitle.textContent = product.name;
    modalDescription.textContent = product.description;
    productModal.classList.add('active');
}

// Contact sales function
function contactSales() {
    const salesSection = document.getElementById('contact');
    productModal.classList.remove('active');
    salesSection.scrollIntoView({ behavior: 'smooth' });
}

// Create product card function
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-category', product.category);
    
    card.innerHTML = `
        <img src="${product.image_url}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
        </div>
    `;
    
    card.addEventListener('click', () => showProductModal(product));
    return card;
}

// Load products function
async function loadProducts() {
    try {
        const { data: products, error } = await supabase
            .from('products')
            .select('*');

        if (error) throw error;
        
        loadingElement.style.display = 'none';
        
        if (products.length === 0) {
            // Use sample data if no products in database
            sampleProducts.forEach(product => {
                const card = createProductCard(product);
                productsGrid.appendChild(card);
            });
        } else {
            products.forEach(product => {
                const card = createProductCard(product);
                productsGrid.appendChild(card);
            });
        }
    } catch (error) {
        console.error('Error loading products:', error);
        loadingElement.style.display = 'none';
        
        // Fallback to sample data
        sampleProducts.forEach(product => {
            const card = createProductCard(product);
            productsGrid.appendChild(card);
        });
    }
}

// Backup sales team data
const sampleSalesTeam = [
    {
        id: 1,
        name: 'Budi Santoso',
        phone: '081234567890',
        area: 'Jakarta & Sekitarnya',
        job_position: 'Senior Sales Representative',
        is_active: true,
        created_at: new Date().toISOString()
    },
    {
        id: 2,
        name: 'Sari Indah',
        phone: '081234567891',
        area: 'Bekasi & Depok',
        job_position: 'Sales Representative',
        is_active: true,
        created_at: new Date().toISOString()
    },
    {
        id: 3,
        name: 'Ahmad Rifai',
        phone: '081234567892',
        area: 'Tangerang & BSD',
        job_position: 'Sales Manager',
        is_active: true,
        created_at: new Date().toISOString()
    }
];

// Load sales contacts function
async function loadSalesContacts() {
    try {
        const { data: salesTeam, error } = await supabase
            .from('sales_team')
            .select('*')
            .eq('is_active', true);

        if (error) throw error;

        const teamToDisplay = salesTeam?.length > 0 ? salesTeam : sampleSalesTeam;
        
        teamToDisplay.forEach(member => {
            const contactCard = document.createElement('div');
            contactCard.className = 'sales-contact-card';
            
            // Format phone number for WhatsApp
            const whatsappNumber = member.phone.startsWith('0') ? 
                '62' + member.phone.slice(1) : member.phone;
            
            contactCard.innerHTML = `
                <h4>${member.name}</h4>
                <p class="position">${member.job_position}</p>
                <p class="area">${member.area}</p>
                <a href="https://wa.me/${whatsappNumber}?text=Halo%20${encodeURIComponent(member.name)}%2C%20saya%20tertarik%20dengan%20produk%20UPVC%20Frame%2081." 
                   class="phone" 
                   target="_blank"
                   rel="noopener noreferrer">
                   Chat via WhatsApp
                </a>
            `;
            salesContacts.appendChild(contactCard);
        });
    } catch (error) {
        console.error('Error loading sales team:', error);
        
        // Fallback to sample data
        sampleSalesTeam.forEach(member => {
            const contactCard = document.createElement('div');
            contactCard.className = 'sales-contact-card';
            
            // Format phone number for WhatsApp
            const whatsappNumber = member.phone.startsWith('0') ? 
                '62' + member.phone.slice(1) : member.phone;
            
            contactCard.innerHTML = `
                <h4>${member.name}</h4>
                <p class="position">${member.job_position}</p>
                <p class="area">${member.area}</p>
                <a href="https://wa.me/${whatsappNumber}?text=Halo%20${encodeURIComponent(member.name)}%2C%20saya%20tertarik%20dengan%20produk%20UPVC%20Frame%2081." 
                   class="phone" 
                   target="_blank"
                   rel="noopener noreferrer">
                   Chat via WhatsApp
                </a>
            `;
            salesContacts.appendChild(contactCard);
        });
    }
}

// Load hero background from Supabase
async function loadHeroBackground() {
    try {
        const { data: settings, error } = await supabase
            .from('settings')
            .select('hero_background_url')
            .single();

        if (error) {
            console.error('Error fetching hero background:', error);
            return;
        }

        if (settings?.hero_background_url) {
            const heroBackground = document.querySelector('.hero-background');
            if (heroBackground) {
                // Preload image
                const img = new Image();
                img.onload = function() {
                    heroBackground.style.backgroundImage = `url(${settings.hero_background_url})`;
                    heroBackground.style.opacity = '0';
                    // Fade in the background
                    requestAnimationFrame(() => {
                        heroBackground.style.transition = 'opacity 1s ease-in-out';
                        heroBackground.style.opacity = '1';
                    });
                };
                img.src = settings.hero_background_url;
            }
        }
    } catch (error) {
        console.error('Error in loadHeroBackground:', error);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    loadProducts();
    loadSalesContacts();
    loadHeroBackground();
    initModal();
});
