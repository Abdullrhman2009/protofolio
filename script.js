/* ========================================
   غاردنز | Gardenz - الملف التفاعلي
   جميع الوظائف المطلوبة + غرفة الرسائل
   ======================================== */

// ========== تهيئة جميع الوظائف ==========
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('nav ul li a');
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });
    
    setupImageUpload();
    setupPolls();
    setupConsultationChat();
    setupPlantJournal();
    setupContactForm();
    loadSavedChecklist();
    setupSubscriptionBoxes();
    initChatRoom();
    displayWelcomeMessage();
});

// ========== 1. مسابقة التصوير ==========
function setupImageUpload() {
    const uploadArea = document.getElementById('dropZone');
    const fileInput = document.getElementById('photoUpload');
    
    if (!uploadArea || !fileInput) return;
    
    uploadArea.addEventListener('click', () => fileInput.click());
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            displayImagesPreview(files);
        }
    });
    
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            displayImagesPreview(this.files);
        }
    });
}

function displayImagesPreview(files) {
    const preview = document.getElementById('uploadPreview');
    if (!preview) return;
    
    preview.innerHTML = '';
    const images = Array.from(files).filter(f => f.type.startsWith('image/'));
    
    for (let i = 0; i < Math.min(images.length, 6); i++) {
        const file = images[i];
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.width = '85px';
            img.style.height = '85px';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '12px';
            img.style.margin = '5px';
            img.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
            preview.appendChild(img);
        };
        reader.readAsDataURL(file);
    }
    
    localStorage.setItem('lastContest', JSON.stringify({
        date: new Date().toISOString(),
        count: images.length
    }));
    
    alert(`📸 تم رفع ${images.length} صورة! سيتم إعلان الفائزين قريباً.`);
}

// ========== 2. استطلاعات الرأي ==========
function setupPolls() {
    const pollBtns = document.querySelectorAll('.vote-btn');
    pollBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const pollId = this.dataset.poll;
            const selected = document.querySelector(`input[name="poll${pollId}"]:checked`);
            if (selected) {
                const answer = selected.value;
                let votes = JSON.parse(localStorage.getItem(`poll_${pollId}`) || '{}');
                votes[answer] = (votes[answer] || 0) + 1;
                localStorage.setItem(`poll_${pollId}`, JSON.stringify(votes));
                localStorage.setItem(`voted_${pollId}`, 'true');
                alert(`🌱 شكراً لتصويتك! اخترت: ${answer}`);
                this.disabled = true;
                this.textContent = '✓ تم التصويت';
            } else {
                alert('الرجاء اختيار إجابة');
            }
        });
        
        if (localStorage.getItem(`voted_${btn.dataset.poll}`) === 'true') {
            btn.disabled = true;
            btn.textContent = '✓ تم التصويت';
        }
    });
}

// ========== 3. شات استشاري ==========
function setupConsultationChat() {
    const form = document.getElementById('consultationForm');
    const messageInput = document.getElementById('consultationMessage');
    const status = document.getElementById('consultationStatus');
    const nameInput = document.getElementById('consultationName');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = nameInput ? nameInput.value.trim() : 'زائر';
            const message = messageInput.value.trim();
            
            if (message && message.length >= 5) {
                const consultations = JSON.parse(localStorage.getItem('consultations') || '[]');
                consultations.push({ name, message, date: new Date().toLocaleString('ar-EG') });
                localStorage.setItem('consultations', JSON.stringify(consultations));
                
                if (status) {
                    status.innerHTML = `✓ شكراً ${name}! سيتم الرد خلال 24 ساعة.`;
                    status.style.color = '#3d6b4a';
                }
                messageInput.value = '';
                if (nameInput) nameInput.value = '';
            } else {
                alert('الرجاء كتابة رسالة (5 أحرف على الأقل)');
            }
        });
    }
}

// ========== 4. دفتر النبات ==========
function setupPlantJournal() {
    const form = document.getElementById('journalForm');
    const container = document.getElementById('journalEntries');
    
    if (form) {
        loadJournalEntries();
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('plantName').value.trim();
            const type = document.getElementById('plantType')?.value || 'عام';
            const notes = document.getElementById('plantNotes').value.trim();
            const date = new Date().toLocaleDateString('ar-EG');
            
            if (name) {
                const entry = {
                    id: Date.now(),
                    name, type, notes: notes || 'لا توجد ملاحظات', date
                };
                let entries = JSON.parse(localStorage.getItem('journal') || '[]');
                entries.unshift(entry);
                localStorage.setItem('journal', JSON.stringify(entries));
                displayJournalEntry(entry);
                form.reset();
                alert(`🌿 تم إضافة ${name}`);
            }
        });
    }
    
    function loadJournalEntries() {
        if (!container) return;
        const entries = JSON.parse(localStorage.getItem('journal') || '[]');
        container.innerHTML = '';
        if (entries.length === 0) {
            container.innerHTML = '<p style="color:#5c6e5a; text-align:center;">📒 لا توجد ملاحظات بعد</p>';
        } else {
            entries.forEach(entry => displayJournalEntry(entry));
        }
    }
    
    function displayJournalEntry(entry) {
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'journal-entry';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between;">
                <strong style="color:#2c553c;">🌿 ${escapeHtml(entry.name)}</strong>
                <span style="font-size:0.75rem;">${entry.date}</span>
            </div>
            ${entry.type !== 'عام' ? `<span style="background:#f0ede5; padding:2px 10px; border-radius:20px; font-size:0.75rem;">${escapeHtml(entry.type)}</span>` : ''}
            <p style="margin-top:8px;">📝 ${escapeHtml(entry.notes)}</p>
            <button onclick="deleteEntry(${entry.id})" style="background:#b8860b; color:white; border:none; border-radius:20px; padding:4px 12px; margin-top:8px; cursor:pointer;">حذف</button>
        `;
        container.insertBefore(div, container.firstChild);
    }
}

function deleteEntry(id) {
    if (confirm('حذف الملاحظة؟')) {
        let entries = JSON.parse(localStorage.getItem('journal') || '[]');
        entries = entries.filter(e => e.id !== id);
        localStorage.setItem('journal', JSON.stringify(entries));
        location.reload();
    }
}

// ========== 5. نموذج التواصل ==========
function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('contactName')?.value.trim();
            const email = document.getElementById('contactEmail')?.value.trim();
            const message = document.getElementById('contactMessage')?.value.trim();
            
            if (name && email && message) {
                if (!email.includes('@')) {
                    alert('بريد إلكتروني غير صحيح');
                    return;
                }
                const inquiries = JSON.parse(localStorage.getItem('inquiries') || '[]');
                inquiries.push({ name, email, message, date: new Date().toLocaleString('ar-EG') });
                localStorage.setItem('inquiries', JSON.stringify(inquiries));
                alert(`✓ شكراً ${name}! سنرد عليك قريباً.`);
                form.reset();
            } else {
                alert('الرجاء ملء جميع الحقول');
            }
        });
    }
}

// ========== 6. قائمة التحقق ==========
function loadSavedChecklist() {
    const checkboxes = document.querySelectorAll('.checklist input[type="checkbox"]');
    checkboxes.forEach((cb, i) => {
        if (localStorage.getItem(`check_${i}`) === 'true') cb.checked = true;
        cb.addEventListener('change', () => localStorage.setItem(`check_${i}`, cb.checked));
    });
    updateProgress();
}

function updateProgress() {
    const boxes = document.querySelectorAll('.checklist input[type="checkbox"]');
    const total = boxes.length;
    const done = Array.from(boxes).filter(cb => cb.checked).length;
    const prog = document.getElementById('checklistProgress');
    if (prog) prog.innerHTML = `📊 التقدم: ${done} من ${total} (${Math.round(done/total*100) || 0}%)`;
}

// ========== 7. صناديق الاشتراك ==========
function setupSubscriptionBoxes() {
    const btns = document.querySelectorAll('.subscribe-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', function() {
            const box = this.dataset.box;
            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            cart.push({ box, date: new Date().toISOString() });
            localStorage.setItem('cart', JSON.stringify(cart));
            alert(`🎁 تم إضافة ${box}! سنتواصل معك لتأكيد الطلب.`);
        });
    });
}

// ========== 8. غرفة الرسائل (Chat Room) ==========
let username = '';
let refreshInterval = null;

function initChatRoom() {
    const container = document.getElementById('chatRoom');
    if (!container) return;
    
    let saved = localStorage.getItem('chat_username');
    if (!saved) {
        saved = prompt('مرحباً! أدخل اسمك للدردشة مع البستانيين الآخرين:', 'بستاني_' + Math.floor(Math.random() * 1000));
        if (!saved) saved = 'زائر';
        localStorage.setItem('chat_username', saved);
    }
    username = saved;
    
    const nameDisplay = document.getElementById('chatUsername');
    if (nameDisplay) nameDisplay.textContent = username;
    
    loadMessages();
    if (refreshInterval) clearInterval(refreshInterval);
    refreshInterval = setInterval(loadMessages, 3000);
    
    const sendBtn = document.getElementById('sendMsgBtn');
    const msgInput = document.getElementById('chatMsgInput');
    if (sendBtn && msgInput) {
        sendBtn.addEventListener('click', () => sendMessage());
        msgInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
    }
    
    updateOnlineCount();
    setInterval(updateOnlineCount, 10000);
}

function sendMessage() {
    const input = document.getElementById('chatMsgInput');
    const msg = input.value.trim();
    if (!msg) return;
    
    const message = {
        id: Date.now(),
        user: username,
        text: msg,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        timestamp: new Date().toISOString()
    };
    
    let msgs = JSON.parse(localStorage.getItem('chat_messages') || '[]');
    msgs.push(message);
    if (msgs.length > 200) msgs = msgs.slice(-200);
    localStorage.setItem('chat_messages', JSON.stringify(msgs));
    
    input.value = '';
    loadMessages();
    const area = document.getElementById('chatMsgsArea');
    if (area) area.scrollTop = area.scrollHeight;
}

function loadMessages() {
    const area = document.getElementById('chatMsgsArea');
    if (!area) return;
    
    let msgs = JSON.parse(localStorage.getItem('chat_messages') || '[]');
    if (msgs.length === 0) {
        area.innerHTML = '<div style="text-align:center; padding:40px;">💬 مرحباً! ابدأ المحادثة مع البستانيين الآخرين</div>';
        return;
    }
    
    const scrollBottom = area.scrollHeight - area.clientHeight <= area.scrollTop + 50;
    
    area.innerHTML = msgs.map(msg => `
        <div class="chat-message ${msg.user === username ? 'my-message' : 'other-message'}">
            <div class="message-sender">${escapeHtml(msg.user)}</div>
            <div class="message-text">${escapeHtml(msg.text)}</div>
            <div class="message-time">${msg.time}</div>
        </div>
    `).join('');
    
    if (scrollBottom) area.scrollTop = area.scrollHeight;
}

function updateOnlineCount() {
    const span = document.getElementById('onlineCount');
    if (!span) return;
    
    const msgs = JSON.parse(localStorage.getItem('chat_messages') || '[]');
    const recent = Date.now() - 5 * 60 * 1000;
    const users = new Set();
    msgs.forEach(msg => {
        if (new Date(msg.timestamp).getTime() > recent) users.add(msg.user);
    });
    span.textContent = Math.max(users.size, 1);
}

function displayWelcomeMessage() {
    const last = localStorage.getItem('lastVisit');
    const today = new Date().toDateString();
    if (last !== today) {
        console.log('🌱 مرحباً بك في غاردنز');
        localStorage.setItem('lastVisit', today);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.deleteEntry = deleteEntry;