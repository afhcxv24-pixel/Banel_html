// ===============================================
// script.js - ملف الجافاسكربت الرئيسي للوحة التحكم
// ===============================================

// ===============================================
// المتغيرات العامة
// ===============================================
let JWT_TOKEN = null;
let friends = JSON.parse(localStorage.getItem('stravex_friends')) || {};
let keys = JSON.parse(localStorage.getItem('stravex_keys')) || {};
let currentKey = null;
let guestConnected = false;
let currentGuestUid = null;
let requestLogs = JSON.parse(localStorage.getItem('stravex_logs')) || [];
let clickCount = 0;

// رسائل الميزات (من السورسات)
let featureMessages = JSON.parse(localStorage.getItem('stravex_feature_messages')) || {
    squad: "تم إنشاء السكواد بنجاح. استخدم /join للانضمام",
    room: "تم فتح الغرفة. كود الغرفة: {room_code}",
    ghost: "تم إرسال الشبح بنجاح إلى الفريق",
    emote: "تم إرسال الرقصة بنجاح إلى {player_count} لاعب",
    attack: "بدأ الهجوم على الهدف {target_id}",
    error: "❌ حدث خطأ. الرجاء المحاولة مرة أخرى.",
    success: "✅ تمت العملية بنجاح!",
    welcome: "مرحباً بك في بوت STRAVEX V1",
    owner: "STRAVEX"
};

// ===============================================
// تهيئة الصفحة
// ===============================================
document.addEventListener('DOMContentLoaded', function() {
    loadFriends();
    loadKeysList();
    loadFeatureMessages();
    loadLogs();
    
    // إضافة مستمع للنقر على الشعار (لفتح المطور - اختياري)
    const logo = document.querySelector('.stravex-text');
    if (logo) {
        logo.addEventListener('click', function() {
            clickCount++;
            if (clickCount >= 10) {
                document.getElementById('devButton').style.display = 'block';
                clickCount = 0;
                showNotification('🔓 تم فتح لوحة المطور');
            }
        });
    }
});

// ===============================================
// دوال رسائل الميزات
// ===============================================
function loadFeatureMessages() {
    // تحميل جميع الرسائل
    if (document.getElementById('squadMessageContent')) {
        document.getElementById('squadMessageContent').textContent = featureMessages.squad;
        document.getElementById('squadMessageInput').value = featureMessages.squad;
    }
    
    if (document.getElementById('roomMessageContent')) {
        document.getElementById('roomMessageContent').textContent = featureMessages.room;
        document.getElementById('roomMessageInput').value = featureMessages.room;
    }
    
    if (document.getElementById('ghostMessageContent')) {
        document.getElementById('ghostMessageContent').textContent = featureMessages.ghost;
        document.getElementById('ghostMessageInput').value = featureMessages.ghost;
    }
    
    if (document.getElementById('emoteMessageContent')) {
        document.getElementById('emoteMessageContent').textContent = featureMessages.emote;
        document.getElementById('emoteMessageInput').value = featureMessages.emote;
    }
    
    if (document.getElementById('attackMessageContent')) {
        document.getElementById('attackMessageContent').textContent = featureMessages.attack;
        document.getElementById('attackMessageInput').value = featureMessages.attack;
    }
    
    if (document.getElementById('errorMessageContent')) {
        document.getElementById('errorMessageContent').textContent = featureMessages.error;
        document.getElementById('errorMessageInput').value = featureMessages.error;
    }
    
    if (document.getElementById('successMessageContent')) {
        document.getElementById('successMessageContent').textContent = featureMessages.success;
        document.getElementById('successMessageInput').value = featureMessages.success;
    }
    
    if (document.getElementById('displayWelcomeMessage')) {
        document.getElementById('displayWelcomeMessage').textContent = featureMessages.welcome;
    }
    
    if (document.getElementById('displayOwnerName')) {
        document.getElementById('displayOwnerName').textContent = featureMessages.owner;
    }
}

function editMessage(type) {
    // إخفاء المحتوى وإظهار حقل الإدخال
    document.getElementById(type + 'MessageContent').style.display = 'none';
    document.getElementById(type + 'MessageInput').classList.add('show');
    
    // إظهار أزرار الحفظ والإلغاء
    document.querySelectorAll(`#${type}MessageCard .save-message-btn, #${type}MessageCard .cancel-message-btn`).forEach(btn => {
        btn.classList.add('show');
    });
}

function saveMessage(type) {
    const input = document.getElementById(type + 'MessageInput');
    const newMessage = input.value;
    
    // حفظ في localStorage
    featureMessages[type] = newMessage;
    localStorage.setItem('stravex_feature_messages', JSON.stringify(featureMessages));
    
    // تحديث العرض
    document.getElementById(type + 'MessageContent').textContent = newMessage;
    
    // إذا كانت رسالة الترحيب أو اسم المالك، تحديثها في المكان المخصص
    if (type === 'welcome' && document.getElementById('displayWelcomeMessage')) {
        document.getElementById('displayWelcomeMessage').textContent = newMessage;
    }
    if (type === 'owner' && document.getElementById('displayOwnerName')) {
        document.getElementById('displayOwnerName').textContent = newMessage;
    }
    
    // إعادة الحالة
    document.getElementById(type + 'MessageContent').style.display = 'block';
    document.getElementById(type + 'MessageInput').classList.remove('show');
    document.querySelectorAll(`#${type}MessageCard .save-message-btn, #${type}MessageCard .cancel-message-btn`).forEach(btn => {
        btn.classList.remove('show');
    });
    
    showNotification('✅ تم حفظ الرسالة بنجاح');
}

function cancelEdit(type) {
    document.getElementById(type + 'MessageContent').style.display = 'block';
    document.getElementById(type + 'MessageInput').classList.remove('show');
    document.querySelectorAll(`#${type}MessageCard .save-message-btn, #${type}MessageCard .cancel-message-btn`).forEach(btn => {
        btn.classList.remove('show');
    });
    
    // إعادة القيمة الأصلية
    document.getElementById(type + 'MessageInput').value = featureMessages[type];
}

// ===============================================
// دوال المطور - فتح نافذة إدخال الكود
// ===============================================
function openDevPasswordModal() {
    document.getElementById('devPasswordModal').classList.add('show');
    document.getElementById('devCode').value = '';
    document.getElementById('devCodeError').classList.remove('show');
}

function closeDevPasswordModal() {
    document.getElementById('devPasswordModal').classList.remove('show');
}

function checkDevCode() {
    const enteredCode = document.getElementById('devCode').value;
    const DEV_CODE = "20070"; // كود المطور الافتراضي
    
    if (enteredCode === DEV_CODE) {
        closeDevPasswordModal();
        openDevModal();
    } else {
        const errorDiv = document.getElementById('devCodeError');
        errorDiv.textContent = '❌ كود المطور غير صحيح';
        errorDiv.classList.add('show');
    }
}

function openDevModal() {
    document.getElementById('devModal').classList.add('show');
    loadKeysList();
}

function closeDevModal() {
    document.getElementById('devModal').classList.remove('show');
}

function switchDevTab(tab) {
    const tabs = document.querySelectorAll('.dev-tab');
    const contents = document.querySelectorAll('.dev-tab-content');
    
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.remove('active'));
    
    if (tab === 'keys') {
        tabs[0].classList.add('active');
        document.getElementById('keysTab').classList.add('active');
    }
}

// ===============================================
// دوال المفاتيح
// ===============================================
function switchKeyTab(tab) {
    const personalTab = document.querySelector('.key-tab.personal');
    const publicTab = document.querySelector('.key-tab.public');
    const personalContent = document.getElementById('personalKeyTab');
    const publicContent = document.getElementById('publicKeyTab');

    if (tab === 'personal') {
        personalTab.classList.add('active');
        publicTab.classList.remove('active');
        personalContent.style.display = 'block';
        publicContent.style.display = 'none';
    } else {
        publicTab.classList.add('active');
        personalTab.classList.remove('active');
        publicContent.style.display = 'block';
        personalContent.style.display = 'none';
    }
}

function generateKeyString() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let segments = [];
    for (let i = 0; i < 3; i++) {
        let seg = '';
        for (let j = 0; j < 4; j++) {
            seg += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        segments.push(seg);
    }
    return `STRAVEX-${segments[0]}-${segments[1]}-${segments[2]}`;
}

function generatePersonalKey() {
    const duration = parseInt(document.getElementById('personalDuration').value);
    const userId = document.getElementById('personalUserId').value.trim();

    const key = generateKeyString();
    const expiresAt = Date.now() + (duration * 60 * 60 * 1000);

    keys[key] = {
        type: 'personal',
        used: false,
        used_by: userId || null,
        created_at: Date.now(),
        expires_at: expiresAt,
        duration: duration
    };

    localStorage.setItem('stravex_keys', JSON.stringify(keys));

    document.getElementById('personalGeneratedKey').innerHTML = `
        ✅ تم توليد المفتاح بنجاح<br>
        <span style="font-size: 18px;">${key}</span><br>
        ⏳ المدة: ${duration} ساعة
        ${userId ? `<br>👤 مخصص لـ: ${userId}` : ''}
    `;
    document.getElementById('personalGeneratedKey').classList.add('show');

    loadKeysList();
}

function generatePublicKey() {
    const duration = parseInt(document.getElementById('publicDuration').value);
    const maxUses = parseInt(document.getElementById('maxUses').value);

    const key = generateKeyString();
    const expiresAt = Date.now() + (duration * 60 * 60 * 1000);

    keys[key] = {
        type: 'public',
        used: false,
        uses_count: 0,
        max_uses: maxUses,
        created_at: Date.now(),
        expires_at: expiresAt,
        duration: duration
    };

    localStorage.setItem('stravex_keys', JSON.stringify(keys));

    document.getElementById('publicGeneratedKey').innerHTML = `
        ✅ تم توليد المفتاح العام بنجاح<br>
        <span style="font-size: 18px;">${key}</span><br>
        ⏳ المدة: ${duration} ساعة<br>
        👥 الحد الأقصى: ${maxUses} penggunaan
    `;
    document.getElementById('publicGeneratedKey').classList.add('show');

    loadKeysList();
}

function loadKeysList() {
    const keysList = document.getElementById('allKeysList');
    if (!keysList) return;

    if (Object.keys(keys).length === 0) {
        keysList.innerHTML = '<p style="color: rgba(255,255,255,0.5);">لا توجد مفاتيح</p>';
        return;
    }

    let html = '';
    Object.entries(keys).forEach(([key, data]) => {
        const expired = Date.now() > data.expires_at;
        const status = data.used ? '🔴 مستخدم' : (expired ? '🟡 منتهي' : '🟢 متاح');
        const typeText = data.type === 'personal' ? 'شخصي' : 'عام';
        
        html += `
            <div class="user-item" style="flex-direction: column; align-items: flex-start;">
                <div style="display: flex; justify-content: space-between; width: 100%;">
                    <span style="color: #00ffff;">${key}</span>
                    <span style="color: ${expired ? '#ffff00' : (data.used ? '#ff4444' : '#00ff00')}">${status}</span>
                </div>
                <div style="color: rgba(255,255,255,0.5); font-size: 12px;">
                    📌 ${typeText} | ⏳ ${data.duration} ساعة
                    ${data.used_by ? ` | 👤 ${data.used_by}` : ''}
                    ${data.max_uses ? ` | 👥 ${data.uses_count || 0}/${data.max_uses}` : ''}
                </div>
            </div>
        `;
    });

    keysList.innerHTML = html;
}

// ===============================================
// دوال تسجيل الدخول
// ===============================================
function loginWithKey() {
    const key = document.getElementById('loginKey').value.trim().toUpperCase();
    
    if (!key) {
        showError('الرجاء إدخال المفتاح');
        return;
    }

    if (keys[key]) {
        if (keys[key].used) {
            showError('هذا المفتاح مستخدم مسبقاً');
            return;
        }
        if (Date.now() > keys[key].expires_at) {
            showError('انتهت صلاحية هذا المفتاح');
            return;
        }

        keys[key].used = true;
        keys[key].used_at = Date.now();
        localStorage.setItem('stravex_keys', JSON.stringify(keys));

        currentKey = key;
        document.getElementById('currentKey').textContent = key.substring(0, 16) + '...';
        
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('dashboard').classList.add('show');
        showNotification('✅ تم تسجيل الدخول بنجاح');
    } else {
        showError('مفتاح غير صحيح');
    }
}

function logout() {
    if (guestConnected) {
        disconnectGuestAccount();
    }
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('dashboard').classList.remove('show');
    showNotification('👋 تم تسجيل الخروج');
}

// ===============================================
// دوال حساب الضيف (تسجيل دخول البوت)
// ===============================================
function connectGuestAccount() {
    const uid = document.getElementById('guestUid').value.trim();
    const password = document.getElementById('guestPassword').value.trim();

    if (!uid || !password) {
        showNotification('❌ الرجاء إدخال UID وكلمة المرور لحساب البوت');
        return;
    }

    showNotification('🔄 جاري تسجيل دخول البوت...');

    // محاكاة تسجيل الدخول إلى Garena
    setTimeout(() => {
        JWT_TOKEN = "jwt_token_" + Date.now();
        guestConnected = true;
        currentGuestUid = uid;
        
        document.getElementById('connectionStatus').textContent = 'البوت متصل';
        document.getElementById('connectionStatus').style.color = '#00ff00';
        document.getElementById('connectBtn').style.display = 'none';
        document.getElementById('disconnectBtn').style.display = 'block';
        document.getElementById('sendRequestBtn').disabled = false;
        document.getElementById('removeFriendBtn').disabled = false;
        document.getElementById('tokenStatus').textContent = 'البوت متصل';
        document.getElementById('tokenStatus').style.color = '#00ff00';
        
        document.getElementById('connectionResult').innerHTML = `✅ تم تسجيل دخول البوت بنجاح (UID: ${uid})`;
        document.getElementById('connectionResult').classList.add('show');
        setTimeout(() => document.getElementById('connectionResult').classList.remove('show'), 3000);
        
        // تسجيل في السجل
        addLog('system', `تم تسجيل دخول البوت ${uid}`, true);
        
        showNotification('✅ تم تسجيل دخول البوت');
    }, 2000);
}

function disconnectGuestAccount() {
    JWT_TOKEN = null;
    guestConnected = false;
    currentGuestUid = null;
    
    document.getElementById('connectionStatus').textContent = 'غير متصل';
    document.getElementById('connectionStatus').style.color = '#ff4444';
    document.getElementById('connectBtn').style.display = 'block';
    document.getElementById('disconnectBtn').style.display = 'none';
    document.getElementById('sendRequestBtn').disabled = true;
    document.getElementById('removeFriendBtn').disabled = true;
    document.getElementById('tokenStatus').textContent = 'غير متصل';
    document.getElementById('tokenStatus').style.color = '#ff4444';
    
    addLog('system', 'تم قطع اتصال البوت', true);
    
    showNotification('👋 تم قطع اتصال البوت');
}

// ===============================================
// دوال الصداقات
// ===============================================
function sendFriendRequest() {
    const targetId = document.getElementById('targetUid').value.trim();
    const duration = parseInt(document.getElementById('duration').value);

    if (!targetId) {
        showNotification('❌ الرجاء إدخال UID اللاعب المستهدف');
        return;
    }

    if (!JWT_TOKEN || !guestConnected) {
        showNotification('❌ البوت غير متصل. الرجاء تسجيل دخول البوت أولاً');
        return;
    }

    if (targetId === currentGuestUid) {
        showNotification('❌ لا يمكن إرسال طلب صداقة إلى نفس حساب البوت');
        return;
    }

    showNotification('🔄 جاري إرسال طلب الصداقة...');

    setTimeout(() => {
        const success = Math.random() > 0.2;
        
        if (success) {
            const names = ['STRAVEX_King', 'FireMaster', 'DragonSlayer', 'ProGamer', 'LegendFF', 'ShadowHunter', 'NightKing'];
            const name = names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 1000);
            
            const expiry = Date.now() + (duration * 24 * 60 * 60 * 1000);
            
            friends[targetId] = {
                name: name,
                region: 'ME',
                level: Math.floor(Math.random() * 70) + 20,
                expiry: expiry,
                added_at: Date.now(),
                added_by_bot: currentGuestUid
            };
            
            localStorage.setItem('stravex_friends', JSON.stringify(friends));
            
            // استخدام رسالة النجاح من الميزات
            document.getElementById('requestResult').innerHTML = featureMessages.success + ` (${name} - ${targetId})`;
            document.getElementById('requestResult').classList.add('show');
            setTimeout(() => document.getElementById('requestResult').classList.remove('show'), 5000);
            
            loadFriends();
            addLog(targetId, `✅ تم إرسال طلب صداقة إلى ${name}`, true);
            showNotification(featureMessages.success);
        } else {
            // استخدام رسالة الخطأ من الميزات
            document.getElementById('requestResult').innerHTML = featureMessages.error;
            document.getElementById('requestResult').classList.add('show');
            setTimeout(() => document.getElementById('requestResult').classList.remove('show'), 5000);
            
            addLog(targetId, '❌ فشل إرسال طلب الصداقة', false);
            showNotification(featureMessages.error);
        }
        
        document.getElementById('targetUid').value = '';
    }, 2000);
}

function removeFriend() {
    const targetId = document.getElementById('removeUid').value.trim();

    if (!targetId) {
        showNotification('❌ الرجاء إدخال UID الصديق المراد حذفه');
        return;
    }

    if (!JWT_TOKEN || !guestConnected) {
        showNotification('❌ البوت غير متصل');
        return;
    }

    if (!friends[targetId]) {
        showNotification('❌ هذا اللاعب ليس في قائمة الأصدقاء');
        return;
    }

    const name = friends[targetId].name;
    delete friends[targetId];
    localStorage.setItem('stravex_friends', JSON.stringify(friends));
    
    document.getElementById('removeResult').innerHTML = featureMessages.success + ` (تم حذف ${name})`;
    document.getElementById('removeResult').classList.add('show');
    setTimeout(() => document.getElementById('removeResult').classList.remove('show'), 3000);
    
    loadFriends();
    addLog(targetId, `✅ تم حذف الصديق ${name}`, true);
    showNotification(featureMessages.success);
    document.getElementById('removeUid').value = '';
}

function loadFriends() {
    const list = document.getElementById('friendsList');
    const count = document.getElementById('friendsCount');
    
    if (!list || !count) return;
    
    const entries = Object.entries(friends);
    count.textContent = entries.length;

    if (entries.length === 0) {
        list.innerHTML = '<div style="text-align: center; color: rgba(255,255,255,0.5); padding: 30px;"><i class="fas fa-inbox" style="font-size: 50px;"></i><p>لا يوجد أصدقاء</p></div>';
        return;
    }

    let html = '';
    entries.forEach(([uid, data]) => {
        const remaining = Math.ceil((data.expiry - Date.now()) / (1000 * 60 * 60 * 24));
        html += `
            <div class="user-item">
                <div>
                    <div style="color: white;">${data.name}</div>
                    <div style="color: #00ffff;">${uid}</div>
                    <div style="color: rgba(255,255,255,0.5);">مستوى ${data.level} | متبقي ${remaining} يوم</div>
                    <div style="color: #ff00ff; font-size: 12px;">تمت الإضافة بواسطة البوت: ${data.added_by_bot}</div>
                </div>
                <button onclick="quickRemove('${uid}')" style="background: none; border: none; color: #ff4444; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });
    list.innerHTML = html;
}

function quickRemove(uid) {
    if (confirm('هل أنت متأكد من حذف هذا الصديق؟')) {
        const name = friends[uid].name;
        delete friends[uid];
        localStorage.setItem('stravex_friends', JSON.stringify(friends));
        loadFriends();
        addLog(uid, `✅ تم حذف الصديق ${name}`, true);
        showNotification(featureMessages.success);
    }
}

// ===============================================
// دوال السجلات
// ===============================================
function addLog(targetId, message, success) {
    const logEntry = {
        id: targetId,
        message: message,
        success: success,
        time: new Date().toLocaleString('ar-EG'),
        bot: currentGuestUid || 'غير معروف'
    };
    
    requestLogs.unshift(logEntry);
    if (requestLogs.length > 50) requestLogs.pop();
    
    localStorage.setItem('stravex_logs', JSON.stringify(requestLogs));
    loadLogs();
}

function loadLogs() {
    const logsDiv = document.getElementById('requestLogs');
    if (!logsDiv) return;
    
    if (requestLogs.length === 0) {
        logsDiv.innerHTML = '<div style="text-align: center; color: rgba(255,255,255,0.5); padding: 20px;">لا توجد طلبات بعد</div>';
        return;
    }
    
    let html = '';
    requestLogs.slice(0, 20).forEach(log => {
        const statusClass = log.success ? 'log-success' : 'log-error';
        html += `
            <div class="log-entry">
                <span class="log-time">${log.time}</span>
                <span class="${statusClass}">${log.message}</span>
                <div style="font-size: 11px; color: #ff00ff;">البوت: ${log.bot}</div>
            </div>
        `;
    });
    
    logsDiv.innerHTML = html;
}

// ===============================================
// دوال API الخارجية (للاتصال بالملفات المستخرجة)
// ===============================================

// دالة تسجيل الدخول إلى Garena باستخدام الدوال من stravex_token.py
async function loginToGarena(uid, password) {
    try {
        // هنا يتم استدعاء API حقيقي أو محاكاة
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ uid, password })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في تسجيل الدخول:', error);
        return { success: false, error: error.message };
    }
}

// دالة إرسال طلب صداقة باستخدام الدوال من main.py
async function sendFriendRequestAPI(targetId, duration) {
    try {
        const response = await fetch('/api/send-friend-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                targetId, 
                duration,
                token: JWT_TOKEN,
                botUid: currentGuestUid
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في إرسال طلب الصداقة:', error);
        return { success: false, error: error.message };
    }
}

// دالة إنشاء سكواد باستخدام الدوال من squad_spam.py
async function createSquadAPI(mode) {
    try {
        const response = await fetch('/api/create-squad', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                mode,
                token: JWT_TOKEN
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في إنشاء السكواد:', error);
        return { success: false, error: error.message };
    }
}

// دالة إرسال شبح باستخدام الدوال من ghost_spam.py
async function sendGhostAPI(targetUid, ghostName, teamCode) {
    try {
        const response = await fetch('/api/send-ghost', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                targetUid,
                ghostName,
                teamCode,
                token: JWT_TOKEN
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في إرسال الشبح:', error);
        return { success: false, error: error.message };
    }
}

// دالة إرسال رقصة باستخدام الدوال من emote_spam.py
async function sendEmoteAPI(targetUid, emoteNumber) {
    try {
        const response = await fetch('/api/send-emote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                targetUid,
                emoteNumber,
                token: JWT_TOKEN
            })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في إرسال الرقصة:', error);
        return { success: false, error: error.message };
    }
}

// دالة فتح غرفة باستخدام الدوال من room_spam.py
async function openRoomAPI() {
    try {
        const response = await fetch('/api/open-room', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: JWT_TOKEN })
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('خطأ في فتح الغرفة:', error);
        return { success: false, error: error.message };
    }
}

// ===============================================
// دوال مساعدة
// ===============================================
function showError(message) {
    const errorDiv = document.getElementById('loginError');
    if (errorDiv) {
        errorDiv.textContent = `❌ ${message}`;
        errorDiv.classList.add('show');
        setTimeout(() => errorDiv.classList.remove('show'), 3000);
    }
}

function showNotification(message) {
    const notif = document.getElementById('notification');
    if (notif) {
        notif.textContent = message;
        notif.classList.add('show');
        setTimeout(() => notif.classList.remove('show'), 3000);
    }
}

// تصدير الدوال لاستخدامها في HTML
window.loginWithKey = loginWithKey;
window.logout = logout;
window.connectGuestAccount = connectGuestAccount;
window.disconnectGuestAccount = disconnectGuestAccount;
window.sendFriendRequest = sendFriendRequest;
window.removeFriend = removeFriend;
window.quickRemove = quickRemove;
window.openDevPasswordModal = openDevPasswordModal;
window.closeDevPasswordModal = closeDevPasswordModal;
window.checkDevCode = checkDevCode;
window.openDevModal = openDevModal;
window.closeDevModal = closeDevModal;
window.switchDevTab = switchDevTab;
window.switchKeyTab = switchKeyTab;
window.generatePersonalKey = generatePersonalKey;
window.generatePublicKey = generatePublicKey;
window.editMessage = editMessage;
window.saveMessage = saveMessage;
window.cancelEdit = cancelEdit;

// دوال API
window.loginToGarena = loginToGarena;
window.sendFriendRequestAPI = sendFriendRequestAPI;
window.createSquadAPI = createSquadAPI;
window.sendGhostAPI = sendGhostAPI;
window.sendEmoteAPI = sendEmoteAPI;
window.openRoomAPI = openRoomAPI;