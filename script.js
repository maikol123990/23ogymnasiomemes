// Σύστημα Αποθήκευσης
let storage = JSON.parse(localStorage.getItem('memeHubData')) || {
    favorites: [],
    saved: []
};

// --- ADMIN LOGIN LOGIC ---
function openLogin() {
    document.getElementById('admin-login-modal').style.display = 'flex';
}

function closeLogin() {
    document.getElementById('admin-login-modal').style.display = 'none';
}

function attemptLogin() {
    const user = document.getElementById('admin-user').value;
    const pass = document.getElementById('admin-pass').value;
    const modalContent = document.querySelector('.modal-content');

    if (user === "admin23o" && pass === "hardwere992") {
        notify("✅ Login Επιτυχές! Καλωσήρθες Admin.");
        closeLogin();
        // Ξεκλείδωμα Dashboard
        const btn = document.getElementById('admin-panel-btn');
        btn.style.color = "var(--admin-gold)";
        btn.innerHTML = '<i class="fas fa-crown"></i> Admin Dashboard';
    } else {
        notify("❌ Λάθος στοιχεία! Πρόσβαση απαγορεύεται.");
        modalContent.classList.add('shake');
        setTimeout(() => modalContent.classList.remove('shake'), 400);
    }
}

// --- CORE FUNCTIONS ---
function notify(msg) {
    const area = document.getElementById('notification-area');
    const note = document.createElement('div');
    note.className = 'notification';
    note.innerText = msg;
    area.appendChild(note);
    setTimeout(() => note.remove(), 3500);
}

function goHome() {
    filterPosts('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify("Επιστροφή στην Αρχική");
}

function showPreview(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            document.getElementById('image-preview').src = e.target.result;
            document.getElementById('image-preview-container').style.display = 'block';
        }
        reader.readAsDataURL(input.files[0]);
    }
}

function clearPreview() {
    document.getElementById('file-input').value = "";
    document.getElementById('image-preview-container').style.display = 'none';
}

function createNewPost() {
    const cap = document.getElementById('meme-caption').value;
    const file = document.getElementById('file-input').files[0];
    const feed = document.getElementById('posts-feed');
    const id = 'meme_' + Date.now();

    if (!cap && !file) {
        notify("Πρέπει να προσθέσετε περιεχόμενο!");
        return;
    }

    const reader = new FileReader();
    reader.onload = e => {
        const post = `
            <div class="post-card" data-id="${id}">
                <div class="post-header">
                    <div class="user-info">
                        <div class="user-avatar"></div>
                        <span class="username">Ανώνυμος Μαθητής</span>
                    </div>
                </div>
                <div class="post-body">
                    <p>${cap}</p>
                    ${file ? `<img src="${e.target.result}" style="width:100%; border-radius:10px; margin-top:10px;">` : ''}
                </div>
                <div class="post-footer">
                    <div class="interaction" onclick="toggleLike(this, '${id}')">
                        <i class="far fa-thumbs-up"></i> <span class="count">0</span>
                    </div>
                    <div class="interaction" onclick="toggleAction(this, '${id}', 'favorites')">
                        <i class="far fa-heart"></i> Favorite
                    </div>
                    <div class="interaction" onclick="toggleAction(this, '${id}', 'saved')">
                        <i class="far fa-bookmark"></i> Save
                    </div>
                </div>
            </div>`;
        feed.insertAdjacentHTML('afterbegin', post);
        document.getElementById('meme-caption').value = "";
        clearPreview();
        notify("🚀 Το meme δημοσιεύτηκε!");
    };

    if (file) reader.readAsDataURL(file);
    else reader.onload({target: {result: ''}});
}

// --- INTERACTIONS ---
function toggleLike(btn, id) {
    btn.classList.toggle('active-like');
    let count = parseInt(btn.querySelector('.count').innerText);
    const icon = btn.querySelector('i');
    
    if (btn.classList.contains('active-like')) {
        icon.classList.replace('far', 'fas');
        count++;
    } else {
        icon.classList.replace('fas', 'far');
        count--;
    }
    btn.querySelector('.count').innerText = count;
}

function toggleAction(btn, id, type) {
    if (id === 'admin_announcement') return; // Locked για το pinned post

    const isFav = type === 'favorites';
    const activeClass = isFav ? 'active-fav' : 'active-save';
    btn.classList.toggle(activeClass);
    
    const icon = btn.querySelector('i');
    if (btn.classList.contains(activeClass)) {
        icon.classList.replace('far', 'fas');
        storage[type].push(id);
        btn.style.color = isFav ? "#ff4757" : "var(--accent)";
    } else {
        icon.classList.replace('fas', 'far');
        storage[type] = storage[type].filter(item => item !== id);
        btn.style.color = "var(--text-dim)";
    }
    localStorage.setItem('memeHubData', JSON.stringify(storage));
}

function filterPosts(type) {
    const posts = document.querySelectorAll('.post-card');
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    
    if (type === 'all') document.getElementById('menu-home').classList.add('active');
    if (type === 'favorites') document.getElementById('menu-fav').classList.add('active');
    if (type === 'saved') document.getElementById('menu-save').classList.add('active');

    posts.forEach(p => {
        const id = p.getAttribute('data-id');
        if (type === 'all') p.style.display = 'block';
        else {
            if (id === 'admin_announcement') p.style.display = 'none';
            else p.style.display = storage[type].includes(id) ? 'block' : 'none';
        }
    });
}

function handleCookies() {
    localStorage.setItem('cookiesAccepted', 'true');
    document.getElementById('cookie-banner').style.display = 'none';
}

window.onload = () => {
    if (!localStorage.getItem('cookiesAccepted')) {
        document.getElementById('cookie-banner').style.display = 'block';
    }
};