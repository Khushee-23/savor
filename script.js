document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Cinematic Canvas Motion Background ---
    const canvas = document.getElementById('motion-bg');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    // Config for particles
    const particleCount = 60;
    const colors = ['#FF5A5F', '#FF8A00', '#2E1A1E']; // Coral, Orange, Dark Red

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Subtle mouse interaction
            if (mouseX && mouseY) {
                const dx = mouseX - this.x;
                const dy = mouseY - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 150) {
                    this.x -= dx * 0.01;
                    this.y -= dy * 0.01;
                }
            }

            // Wrap around edges
            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.fill();
        }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    // Mouse tracking for parallax
    let mouseX = null;
    let mouseY = null;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateBg() {
        // Clear with slight trailing effect
        ctx.fillStyle = 'rgba(3, 3, 5, 0.2)'; 
        ctx.fillRect(0, 0, width, height);

        // Draw connecting lines
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            
            for (let j = i; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = particles[i].color;
                    ctx.globalAlpha = (1 - distance / 120) * 0.15;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(animateBg);
    }
    animateBg();

    // --- 2. Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, revealOptions);

    revealElements.forEach(el => revealObserver.observe(el));

    // Initial check for elements in viewport
    setTimeout(() => {
        revealElements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('active');
            }
        });
    }, 100);

    // --- 3. FAQ Accordion Logic ---
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');

            // Close all other accordions
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.faq-answer').style.maxHeight = null;
            });

            // Toggle current
            if (!isOpen) {
                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });

    // --- 4. Ingredient Input System ---
    const tagsWrapper = document.getElementById('tags-wrapper');
    const ingredientInput = document.getElementById('ingredient-input');
    const generateBtn = document.getElementById('generate-btn');
    
    tagsWrapper.addEventListener('click', (e) => {
        if(e.target === tagsWrapper) ingredientInput.focus();
    });

    function addTag(value) {
        value = value.trim().toLowerCase();
        if (value === '') return;

        const existingTags = Array.from(tagsWrapper.querySelectorAll('.tag span')).map(span => span.textContent);
        if (existingTags.includes(value)) {
            ingredientInput.value = '';
            return;
        }

        const tagElement = document.createElement('div');
        tagElement.classList.add('tag');
        tagElement.setAttribute('data-value', value);
        
        tagElement.innerHTML = `
            <span>${value}</span>
            <i class="fa-solid fa-xmark remove-tag"></i>
        `;

        tagsWrapper.insertBefore(tagElement, ingredientInput);
        ingredientInput.value = '';
    }

    ingredientInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag(ingredientInput.value);
        } else if (e.key === 'Backspace' && ingredientInput.value === '') {
            const tags = tagsWrapper.querySelectorAll('.tag');
            if (tags.length > 0) {
                tags[tags.length - 1].remove();
            }
        }
    });

    tagsWrapper.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-tag')) {
            e.target.closest('.tag').remove();
        }
    });

    // --- 5. Mock AI Recipe Generation Logic ---
    const generatedSection = document.getElementById('generated-recipes');
    const recipeGrid = document.getElementById('recipe-grid');
    const emptyState = document.getElementById('empty-state');
    const loadingState = document.getElementById('loading-state');

    const mockDatabase = [
        {
            title: "Creamy Garlic Parmesan Pasta",
            desc: "A rich, restaurant-quality pasta dish.",
            ingredients: ["pasta", "garlic", "parmesan", "cream", "butter"],
            time: "20 Min",
            cals: "650 kcal",
            difficulty: "easy",
            img: "https://images.unsplash.com/photo-1612874742237-6526221588e3?q=80&w=800&auto=format&fit=crop"
        },
        {
            title: "Classic Avocado Toast with Egg",
            desc: "The ultimate breakfast or quick healthy lunch.",
            ingredients: ["bread", "avocado", "egg", "lemon", "salt"],
            time: "10 Min",
            cals: "350 kcal",
            difficulty: "easy",
            img: "https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=800&auto=format&fit=crop"
        },
        {
            title: "Hearty Tomato Basil Soup",
            desc: "Comforting, warm, and perfect for cold days.",
            ingredients: ["tomato", "basil", "onion", "garlic", "cream"],
            time: "35 Min",
            cals: "280 kcal",
            difficulty: "medium",
            img: "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=800&auto=format&fit=crop"
        },
        {
            title: "Lemon Herb Roasted Chicken",
            desc: "A classic Sunday roast with vibrant citrus notes.",
            ingredients: ["chicken", "lemon", "rosemary", "garlic", "olive oil"],
            time: "60 Min",
            cals: "510 kcal",
            difficulty: "medium",
            img: "https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?q=80&w=800&auto=format&fit=crop"
        }
    ];

    generateBtn.addEventListener('click', () => {
        const currentTags = Array.from(tagsWrapper.querySelectorAll('.tag span')).map(span => span.textContent);
        
        generatedSection.classList.remove('hidden');
        generatedSection.scrollIntoView({ behavior: 'smooth' });

        recipeGrid.innerHTML = '';
        emptyState.classList.add('hidden');
        loadingState.classList.remove('hidden');

        setTimeout(() => {
            loadingState.classList.add('hidden');

            if (currentTags.length === 0) {
                emptyState.classList.remove('hidden');
                return;
            }

            const matchedRecipes = mockDatabase.map(recipe => {
                let matchCount = 0;
                currentTags.forEach(tag => {
                    if (recipe.ingredients.some(ing => ing.includes(tag) || tag.includes(ing))) {
                        matchCount++;
                    }
                });
                
                const matchPercentage = Math.min(Math.round((matchCount / Math.max(currentTags.length, 1)) * 100) + Math.floor(Math.random() * 20), 100);
                return { ...recipe, matchCount, matchPercentage };
            }).filter(recipe => recipe.matchCount > 0)
              .sort((a, b) => b.matchPercentage - a.matchPercentage);

            if (matchedRecipes.length === 0) {
                emptyState.classList.remove('hidden');
            } else {
                renderGeneratedRecipes(matchedRecipes, currentTags);
            }
        }, 1500);
    });

    function renderGeneratedRecipes(recipes, searchTags) {
        recipes.forEach((recipe, index) => {
            const ingredientHtml = recipe.ingredients.map(ing => {
                const isMatched = searchTags.some(tag => ing.includes(tag) || tag.includes(ing));
                return isMatched ? `<span style="color:#fff;font-weight:500;">${ing}</span>` : ing;
            }).join(', ');

            const article = document.createElement('article');
            article.className = 'recipe-card glass reveal-up';
            article.style.transitionDelay = `${index * 0.1}s`;
            
            article.innerHTML = `
                <div class="card-img-wrapper">
                    <img src="${recipe.img}" alt="${recipe.title}">
                    <div class="card-overlay">
                        <button class="btn btn-icon"><i class="fa-regular fa-heart"></i></button>
                    </div>
                    <div class="match-badge">${recipe.matchPercentage}% Match</div>
                </div>
                <div class="card-content">
                    <div class="card-meta">
                        <span class="meta-item"><i class="fa-regular fa-clock"></i> ${recipe.time}</span>
                        <span class="meta-item"><i class="fa-solid fa-fire"></i> ${recipe.cals}</span>
                    </div>
                    <h3 class="card-title">${recipe.title}</h3>
                    <p class="card-desc" style="margin-bottom:0.5rem">${recipe.desc}</p>
                    <div class="card-desc" style="font-size:0.85rem">Includes: ${ingredientHtml}</div>
                    <a href="#" class="view-recipe">Explore <i class="fa-solid fa-arrow-right"></i></a>
                </div>
            `;

            recipeGrid.appendChild(article);
            setTimeout(() => article.classList.add('active'), 50);
        });
    }
});
