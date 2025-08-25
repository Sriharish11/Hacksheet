document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const themeToggle = document.getElementById('themeToggle');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.querySelector('.sidebar');
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const commandBlocks = document.querySelectorAll('.command-block');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    // Initialize the UI
    initializeUI();
    
    // Event Listeners
    themeToggle.addEventListener('click', toggleTheme);
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);
    searchInput.addEventListener('keyup', handleSearch);
    searchButton.addEventListener('click', () => handleSearch({ key: 'Enter' }));
    
    // Setup command block toggles
    setupCommandBlocks();
    
    // Setup navigation
    setupNavigation();
    
    /**
     * Initialize UI elements
     */
    function initializeUI() {
        // Check for saved theme preference
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
        }
        
        // Show the first section by default
        if (sections.length > 0) {
            sections[0].classList.add('active');
        }
        
        // Expand first command block in each tool card for demo purposes
        const firstCommandBlocks = document.querySelectorAll('.tool-card:first-child .command-block:first-child');
        firstCommandBlocks.forEach(block => {
            const content = block.querySelector('.command-content');
            const toggleBtn = block.querySelector('.toggle-btn i');
            if (content && toggleBtn) {
                content.classList.add('active');
                toggleBtn.classList.replace('fa-chevron-down', 'fa-chevron-up');
            }
        });
    }
    
    /**
     * Toggle between light and dark theme
     */
    function toggleTheme() {
        document.body.classList.toggle('light-mode');
        
        // Save theme preference
        const currentTheme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
        localStorage.setItem('theme', currentTheme);
    }
    
    /**
     * Toggle mobile menu visibility
     */
    function toggleMobileMenu() {
        sidebar.classList.toggle('active');
        
        // Add click outside to close
        if (sidebar.classList.contains('active')) {
            document.addEventListener('click', closeMobileMenuOnClickOutside);
        } else {
            document.removeEventListener('click', closeMobileMenuOnClickOutside);
        }
    }
    
    /**
     * Close mobile menu when clicking outside
     */
    function closeMobileMenuOnClickOutside(event) {
        if (!sidebar.contains(event.target) && !mobileMenuToggle.contains(event.target)) {
            sidebar.classList.remove('active');
            document.removeEventListener('click', closeMobileMenuOnClickOutside);
        }
    }
    
    /**
     * Setup command blocks to be collapsible
     */
    function setupCommandBlocks() {
        commandBlocks.forEach(block => {
            const header = block.querySelector('.command-header');
            const content = block.querySelector('.command-content');
            const toggleBtn = block.querySelector('.toggle-btn i');
            
            header.addEventListener('click', () => {
                content.classList.toggle('active');
                
                // Toggle icon
                if (content.classList.contains('active')) {
                    toggleBtn.classList.replace('fa-chevron-down', 'fa-chevron-up');
                } else {
                    toggleBtn.classList.replace('fa-chevron-up', 'fa-chevron-down');
                }
            });
        });
    }
    
    /**
     * Setup navigation links
     */
    function setupNavigation() {
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Remove active class from all links
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Add active class to clicked link
                this.classList.add('active');
                
                // Get the target section
                const targetId = this.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    // Scroll to section
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                    
                    // Close mobile menu if open
                    if (window.innerWidth <= 768) {
                        sidebar.classList.remove('active');
                    }
                }
            });
        });
        
        // Update active nav link on scroll
        window.addEventListener('scroll', updateActiveNavOnScroll);
    }
    
    /**
     * Update active navigation link based on scroll position
     */
    function updateActiveNavOnScroll() {
        const scrollPosition = window.scrollY;
        
        // Find the current section
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                // Remove active class from all links
                navLinks.forEach(link => link.classList.remove('active'));
                
                // Add active class to corresponding link
                const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
                if (correspondingLink) {
                    correspondingLink.classList.add('active');
                }
            }
        });
    }
    
    /**
     * Handle search functionality
     */
    function handleSearch(event) {
        if (event.key === 'Enter' || event.type === 'click') {
            const searchTerm = searchInput.value.toLowerCase().trim();
            
            if (searchTerm === '') {
                // Show all sections and tool cards if search is empty
                sections.forEach(section => section.style.display = 'block');
                document.querySelectorAll('.tool-card').forEach(card => card.style.display = 'block');
                return;
            }
            
            // Hide all sections initially
            sections.forEach(section => section.style.display = 'none');
            
            // Show sections and tool cards that match the search term
            let hasResults = false;
            
            document.querySelectorAll('.tool-card').forEach(card => {
                const toolName = card.querySelector('h3').textContent.toLowerCase();
                const toolDescription = card.querySelector('p').textContent.toLowerCase();
                const commandTexts = Array.from(card.querySelectorAll('.command-content pre code'))
                    .map(code => code.textContent.toLowerCase());
                
                const matchesTool = toolName.includes(searchTerm) || toolDescription.includes(searchTerm);
                const matchesCommand = commandTexts.some(text => text.includes(searchTerm));
                
                if (matchesTool || matchesCommand) {
                    // Show this tool card
                    card.style.display = 'block';
                    
                    // Show the parent section
                    const parentSection = card.closest('.section');
                    if (parentSection) {
                        parentSection.style.display = 'block';
                        hasResults = true;
                    }
                    
                    // If matches command, expand that command block
                    if (matchesCommand) {
                        commandTexts.forEach((text, index) => {
                            if (text.includes(searchTerm)) {
                                const commandBlock = card.querySelectorAll('.command-block')[index];
                                const content = commandBlock.querySelector('.command-content');
                                const toggleBtn = commandBlock.querySelector('.toggle-btn i');
                                
                                content.classList.add('active');
                                toggleBtn.classList.replace('fa-chevron-down', 'fa-chevron-up');
                            }
                        });
                    }
                } else {
                    // Hide this tool card
                    card.style.display = 'none';
                }
            });
            
            // Show a message if no results found
            const noResultsMsg = document.getElementById('no-results-message');
            if (!hasResults) {
                if (!noResultsMsg) {
                    const message = document.createElement('div');
                    message.id = 'no-results-message';
                    message.className = 'tool-card fade-in';
                    message.innerHTML = `<h3>No Results Found</h3><p>No tools or commands match "${searchTerm}". Try a different search term.</p>`;
                    
                    document.querySelector('.content').appendChild(message);
                }
            } else if (noResultsMsg) {
                noResultsMsg.remove();
            }
        }
    }
});