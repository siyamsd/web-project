// EDITOR.JS - Complete Editing System

// Set your admin password here (CHANGE THIS!)
const ADMIN_PASSWORD = "admin123";

// Storage key for saved data
const STORAGE_KEY = "portfolioData";

// Global variables
let isEditMode = false;
let currentEditingElement = null;

// Load saved data when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadSavedData();
    setupEventListeners();
});

// Setup all event listeners
function setupEventListeners() {
    // Edit mode button
    const editBtn = document.getElementById('editModeBtn');
    if (editBtn) {
        editBtn.addEventListener('click', showLogin);
    }
    
    // Login button
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', checkPassword);
    }
    
    // Cancel login button
    const cancelBtn = document.getElementById('cancelLoginBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideLogin);
    }
    
    // Enter key on password field
    const passwordInput = document.getElementById('adminPassword');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') checkPassword();
        });
    }
    
    // Save all button
    const saveAllBtn = document.getElementById('saveAllBtn');
    if (saveAllBtn) {
        saveAllBtn.addEventListener('click', saveAllChanges);
    }
    
    // Exit edit button
    const exitEditBtn = document.getElementById('exitEditBtn');
    if (exitEditBtn) {
        exitEditBtn.addEventListener('click', exitEditMode);
    }
    
    // Close overlay when clicking outside
    const overlay = document.getElementById('loginOverlay');
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) hideLogin();
        });
    }
}

// Show login overlay
function showLogin() {
    const overlay = document.getElementById('loginOverlay');
    if (overlay) {
        overlay.classList.add('active');
        document.getElementById('adminPassword').value = '';
        document.getElementById('loginError').textContent = '';
    }
}

// Hide login overlay
function hideLogin() {
    const overlay = document.getElementById('loginOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

// Check password and enter edit mode
function checkPassword() {
    const password = document.getElementById('adminPassword').value;
    const errorElement = document.getElementById('loginError');
    
    if (password === ADMIN_PASSWORD) {
        hideLogin();
        enterEditMode();
    } else {
        errorElement.textContent = 'Incorrect password!';
    }
}

// Enter edit mode
function enterEditMode() {
    isEditMode = true;
    document.body.classList.add('edit-mode');
    
    // Show admin panel
    const adminPanel = document.getElementById('adminPanel');
    if (adminPanel) {
        adminPanel.classList.add('active');
    }
    
    // Show add buttons
    document.querySelectorAll('.add-item-btn').forEach(btn => {
        btn.style.display = 'block';
    });
    
    // Make all editable elements clickable
    document.querySelectorAll('[data-editable]').forEach(element => {
        element.addEventListener('click', makeEditable);
    });
    
    // Add delete buttons to existing items
    addDeleteButtons();
}

// Exit edit mode
function exitEditMode() {
    isEditMode = false;
    document.body.classList.remove('edit-mode');
    
    // Hide admin panel
    const adminPanel = document.getElementById('adminPanel');
    if (adminPanel) {
        adminPanel.classList.remove('active');
    }
    
    // Hide add buttons
    document.querySelectorAll('.add-item-btn').forEach(btn => {
        btn.style.display = 'none';
    });
    
    // Remove edit listeners
    document.querySelectorAll('[data-editable]').forEach(element => {
        element.removeEventListener('click', makeEditable);
    });
    
    // Remove delete buttons
    document.querySelectorAll('.delete-item-btn, .edit-controls').forEach(el => el.remove());
}

// Make an element editable (inline editing)
function makeEditable(event) {
    if (!isEditMode) return;
    
    const element = event.currentTarget;
    if (element.classList.contains('editing')) return;
    
    const originalContent = element.innerHTML;
    const fieldName = element.getAttribute('data-editable') || 'text';
    
    // Create input or textarea based on content length
    const isLongText = originalContent.length > 100 || originalContent.includes('<br>');
    const input = isLongText ? 
        document.createElement('textarea') : 
        document.createElement('input');
    
    input.value = originalContent.replace(/<br>/g, '\n').replace(/<[^>]*>/g, '');
    input.classList.add('inline-editor');
    input.style.width = '100%';
    input.style.padding = '8px';
    input.style.fontSize = '16px';
    input.style.border = '2px solid #2563eb';
    input.style.borderRadius = '5px';
    
    if (isLongText) {
        input.style.minHeight = '100px';
        input.style.fontFamily = 'inherit';
    }
    
    element.innerHTML = '';
    element.appendChild(input);
    element.classList.add('editing');
    
    input.focus();
    
    // Save on blur
    input.addEventListener('blur', () => {
        const newValue = input.value;
        element.innerHTML = newValue.replace(/\n/g, '<br>');
        element.classList.remove('editing');
        
        // Auto-save after edit
        saveAllChanges();
    });
    
    // Save on Enter (for input fields)
    if (!isLongText) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            }
        });
    }
}

// Add delete buttons to items
function addDeleteButtons() {
    // Add delete to skill cards
    document.querySelectorAll('.skill-card').forEach((card, index) => {
        if (!card.querySelector('.delete-item-btn')) {
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '×';
            deleteBtn.className = 'delete-item-btn';
            deleteBtn.style.position = 'absolute';
            deleteBtn.style.top = '-10px';
            deleteBtn.style.right = '-10px';
            deleteBtn.style.background = '#ef4444';
            deleteBtn.style.color = 'white';
            deleteBtn.style.border = 'none';
            deleteBtn.style.borderRadius = '50%';
            deleteBtn.style.width = '25px';
            deleteBtn.style.height = '25px';
            deleteBtn.style.cursor = 'pointer';
            deleteBtn.style.fontSize = '16px';
            deleteBtn.style.fontWeight = 'bold';
            deleteBtn.onclick = () => deleteItem(card, '.skills-grid');
            card.style.position = 'relative';
            card.appendChild(deleteBtn);
        }
    });
    
    // Add delete to achievement items
    document.querySelectorAll('.achievement-item').forEach((item, index) => {
        if (!item.querySelector('.delete-item-btn')) {
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '×';
            deleteBtn.className = 'delete-item-btn';
            deleteBtn.style.position = 'absolute';
            deleteBtn.style.top = '-10px';
            deleteBtn.style.right = '-10px';
            deleteBtn.style.background = '#ef4444';
            deleteBtn.style.color = 'white';
            deleteBtn.style.border = 'none';
            deleteBtn.style.borderRadius = '50%';
            deleteBtn.style.width = '25px';
            deleteBtn.style.height = '25px';
            deleteBtn.style.cursor = 'pointer';
            deleteBtn.style.fontSize = '16px';
            deleteBtn.style.fontWeight = 'bold';
            deleteBtn.onclick = () => deleteItem(item, '.achievements-list');
            item.style.position = 'relative';
            item.appendChild(deleteBtn);
        }
    });
    
    // Add delete to project cards
    document.querySelectorAll('.project-card').forEach((card, index) => {
        if (!card.querySelector('.delete-item-btn')) {
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '×';
            deleteBtn.className = 'delete-item-btn';
            deleteBtn.style.position = 'absolute';
            deleteBtn.style.top = '-10px';
            deleteBtn.style.right = '-10px';
            deleteBtn.style.background = '#ef4444';
            deleteBtn.style.color = 'white';
            deleteBtn.style.border = 'none';
            deleteBtn.style.borderRadius = '50%';
            deleteBtn.style.width = '25px';
            deleteBtn.style.height = '25px';
            deleteBtn.style.cursor = 'pointer';
            deleteBtn.style.fontSize = '16px';
            deleteBtn.style.fontWeight = 'bold';
            deleteBtn.onclick = () => deleteItem(card, '.projects-grid');
            card.style.position = 'relative';
            card.appendChild(deleteBtn);
        }
    });
}

// Delete an item
function deleteItem(item, containerSelector) {
    if (confirm('Delete this item?')) {
        item.remove();
        saveAllChanges();
    }
}

// Add new skill
function addNewSkill() {
    const skillsGrid = document.getElementById('skillsGrid');
    const newSkill = document.createElement('div');
    newSkill.className = 'skill-card';
    newSkill.textContent = 'New Skill';
    skillsGrid.appendChild(newSkill);
    
    if (isEditMode) {
        addDeleteButtons();
        // Make it editable
        setTimeout(() => {
            const event = { currentTarget: newSkill };
            makeEditable(event);
        }, 100);
    }
    saveAllChanges();
}

// Add new achievement
function addNewAchievement() {
    const achievementsList = document.getElementById('achievementsList');
    const newAchievement = document.createElement('div');
    newAchievement.className = 'achievement-item';
    newAchievement.innerHTML = '<h3>New Achievement</h3><p>Description here</p>';
    achievementsList.appendChild(newAchievement);
    
    if (isEditMode) {
        addDeleteButtons();
    }
    saveAllChanges();
}

// Add new project
function addNewProject() {
    const projectsGrid = document.getElementById('projectsGrid');
    const newProject = document.createElement('div');
    newProject.className = 'project-card';
    newProject.innerHTML = `
        <div class="project-info">
            <h3>New Project</h3>
            <p>Project description goes here</p>
            <div><span class="tech-tag">Tech 1</span><span class="tech-tag">Tech 2</span></div>
            <a href="#" class="github-link">🔗 View on GitHub →</a>
        </div>
    `;
    projectsGrid.appendChild(newProject);
    
    if (isEditMode) {
        addDeleteButtons();
    }
    saveAllChanges();
}

// Save all changes to localStorage
function saveAllChanges() {
    const data = {
        logo: document.getElementById('logoText')?.innerHTML || '',
        heroName: document.getElementById('heroName')?.innerHTML || '',
        heroTitle: document.getElementById('heroTitle')?.innerHTML || '',
        aboutText: document.getElementById('aboutText')?.innerHTML || '',
        skills: document.getElementById('skillsGrid')?.innerHTML || '',
        achievements: document.getElementById('achievementsList')?.innerHTML || '',
        projects: document.getElementById('projectsGrid')?.innerHTML || '',
        resumeText: document.getElementById('resumeText')?.innerHTML || '',
        contactLinks: document.getElementById('contactLinks')?.innerHTML || '',
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    
    // Show save confirmation
    const status = document.getElementById('saveStatus');
    if (status) {
        status.textContent = '✓ Saved!';
        setTimeout(() => {
            status.textContent = '';
        }, 2000);
    }
    
    console.log('Changes saved!');
}

// Load saved data from localStorage
function loadSavedData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) return;
    
    try {
        const data = JSON.parse(savedData);
        
        if (data.logo) document.getElementById('logoText').innerHTML = data.logo;
        if (data.heroName) document.getElementById('heroName').innerHTML = data.heroName;
        if (data.heroTitle) document.getElementById('heroTitle').innerHTML = data.heroTitle;
        if (data.aboutText) document.getElementById('aboutText').innerHTML = data.aboutText;
        if (data.skills) document.getElementById('skillsGrid').innerHTML = data.skills;
        if (data.achievements) document.getElementById('achievementsList').innerHTML = data.achievements;
        if (data.projects) document.getElementById('projectsGrid').innerHTML = data.projects;
        if (data.resumeText) document.getElementById('resumeText').innerHTML = data.resumeText;
        if (data.contactLinks) document.getElementById('contactLinks').innerHTML = data.contactLinks;
        
        console.log('Loaded saved data from', data.lastUpdated);
    } catch (e) {
        console.error('Error loading saved data:', e);
    }
}

// Connect add buttons to functions
document.addEventListener('DOMContentLoaded', () => {
    // Add skill button
    const addSkillBtn = document.querySelector('[data-target="skillsGrid"]');
    if (addSkillBtn) {
        addSkillBtn.onclick = addNewSkill;
    }
    
    // Add achievement button
    const addAchievementBtn = document.querySelector('[data-target="achievementsList"]');
    if (addAchievementBtn) {
        addAchievementBtn.onclick = addNewAchievement;
    }
    
    // Add project button
    const addProjectBtn = document.querySelector('[data-target="projectsGrid"]');
    if (addProjectBtn) {
        addProjectBtn.onclick = addNewProject;
    }
});