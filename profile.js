// ==========================================
// 1. ضع رابط التطبيق (Google Apps Script) هنا !!!
// ==========================================
const scriptURL = 'https://script.google.com/macros/s/AKfycbymqS5mS6uofBqb9u5FCqrOH13Llh6mJmiCa-vETP6Bi5Jl_98I0s_5YS2u5oBtjeyu/exec'; 

// ==========================================
// 2. بيانات المستخدم من localStorage
// ==========================================
const isLoggedIn = localStorage.getItem('userLoggedIn');
const userEmail = localStorage.getItem('userEmail');
const userName = localStorage.getItem('userName') || 'يا صديقي';
const userAge = localStorage.getItem('userAge') || '?';

// متغير لتخزين آخر رسالة من الخادم
let serverMessage = "";

// ==========================================
// 3. التحقق من تسجيل الدخول
// ==========================================
if (isLoggedIn !== 'true' || !userEmail) {
    window.location.href = 'index.html';
} else {
    // ==========================================
    // 4. دالة التحقق من حالة الحظر
    // ==========================================
    function checkBanStatus() {
        const formData = new FormData();
        formData.append('action', 'check_status');
        formData.append('email', userEmail);

        fetch(scriptURL, { method: 'POST', body: formData })
            .then(response => response.text())
            .then(result => {
                console.log('📨 استجابة check_status:', result); // للتتبع
                
                if (result === 'Banned') {
                    alert('⚠️ لقد تم حظر حسابك للتو من قبل الإدارة. سيتم تسجيل خروجك فوراً.');
                    localStorage.clear();
                    window.location.href = 'index.html';
                } else if (result === 'Suspended') {
                    alert('⏳ تم تعليق حسابك مؤقتاً لمدة 5 دقائق. سيتم تسجيل خروجك الآن.');
                    localStorage.clear();
                    window.location.href = 'index.html';
                } else if (result === 'NotFound') {
                    alert('⚠️ تم حذف حسابك من النظام. سيتم تسجيل خروجك.');
                    localStorage.clear();
                    window.location.href = 'index.html';
                } else if (result.startsWith('Success')) {
                    // التنسيق المتوقع: Success|الاسم|العمر|الرسالة
                    const parts = result.split('|');
                    // الرسالة تكون في الجزء الرابع (index 3)
                    const messageFromServer = parts[3] ? parts[3].trim() : "";
                    
                    serverMessage = messageFromServer;
                    
                    // عرض الرسالة في الشريط العلوي
                    displayTickerMessage(serverMessage);
                }
            })
            .catch(error => {
                console.log('خطأ في الاتصال بالخادم، سيتم إعادة المحاولة لاحقاً...', error);
            });
    }

    // استدعاء الدالة فوراً
    checkBanStatus();

    // تكرار الدالة كل 10 ثوانٍ
    setInterval(checkBanStatus, 10000);
}

// ==========================================
// 5. دالة تسجيل الخروج
// ==========================================
function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

// ==========================================
// 6. دالة عرض الرسالة في الشريط المتحرك
// ==========================================
function displayTickerMessage(message) {
    const tickerBox = document.getElementById('ticker-box');
    const tickerMessage = document.getElementById('ticker-message');
    
    if (!tickerBox || !tickerMessage) {
        console.warn('⚠️ عناصر الشريط غير موجودة في الصفحة');
        return;
    }
    
    if (message && message !== "") {
        tickerMessage.innerText = message;
        tickerBox.style.display = 'block';
        console.log('✅ تم عرض الرسالة:', message);
    } else {
        tickerBox.style.display = 'none';
        tickerMessage.innerText = "";
        console.log('ℹ️ لا توجد رسالة جديدة');
    }
}

// ==========================================
// 7. باقي كود التطبيق (الدردشة، الفيديو، PeerJS، إلخ)
// ==========================================
const user = {
    name: userName,
    age: userAge,
    email: userEmail
};

document.getElementById("displayName").innerText = user.name;
document.getElementById("displayAge").innerText = user.age;

// ---------- Firebase ----------
const firebaseConfig = {
    apiKey: "AIzaSyAihDkvyBa8XaDJRNvuPHo2n-_sY3KsR-k",
    authDomain: "testy-87676.firebaseapp.com",
    databaseURL: "https://testy-87676-default-rtdb.firebaseio.com",
    projectId: "testy-87676",
    storageBucket: "testy-87676.firebasestorage.app",
    messagingSenderId: "281875165600",
    appId: "1:281875165600:web:41263c687d86e8d7e074c5"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const onlineRef = db.ref("online-users");

// ---------- PeerJS ----------
const peer = new Peer({
    config: {
        'iceServers': [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
            { urls: 'stun:stun3.l.google.com:19302' },
            { urls: 'stun:stun4.l.google.com:19302' }
        ]
    }
});

// ---------- عناصر الصفحة ----------
const remoteVideo = document.getElementById("remote");
const localVideo = document.getElementById("local");
const myIdSpan = document.getElementById("myId");
const onlineListDiv = document.getElementById("onlineList");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");
const messagesDiv = document.getElementById("messages");
const muteBtn = document.getElementById("muteBtn");
const flipBtn = document.getElementById("flip");
const resolutionSelect = document.getElementById("resolution");
const endCallBtn = document.getElementById("endCallBtn");
const logoutBtn = document.getElementById("logout");
const logoutDialog = document.getElementById("logoutDialog");
const confirmLogoutBtn = document.getElementById("confirmLogout");
const cancelLogoutBtn = document.getElementById("cancelLogout");
const suspendedDialog = document.getElementById("suspendedDialog");
const suspendedOkBtn = document.getElementById("suspendedOkBtn");
const emojiBtn = document.getElementById("emojiBtn");
const emojiPicker = document.getElementById("emojiPicker");
const emojis = document.querySelectorAll(".emoji");

// ---------- الوضع الداكن/الفاتح ----------
const themeToggle = document.getElementById("themeToggle");
let currentTheme = localStorage.getItem("theme") || "dark";

function setTheme(theme) {
    if (theme === "light") {
        document.body.classList.add("light-mode");
        if (themeToggle) themeToggle.innerText = "☀️";
    } else {
        document.body.classList.remove("light-mode");
        if (themeToggle) themeToggle.innerText = "🌙";
    }
    localStorage.setItem("theme", theme);
}

if (themeToggle) {
    themeToggle.addEventListener("click", function() {
        const newTheme = document.body.classList.contains("light-mode") ? "dark" : "light";
        setTheme(newTheme);
    });
}
setTheme(currentTheme);

// ---------- متغيرات عامة للفيديو والمكالمات ----------
let localStream = null;
let currentCall = null;
let currentConnection = null;
let currentCallPeerId = null;
let useFrontCamera = true;
let isMuted = false;
let myPeerId = null;
let heartbeatInterval = null;

let currentResolution = {
    width: { ideal: 854 },
    height: { ideal: 480 }
};

if (endCallBtn) endCallBtn.classList.add("hidden");

function getResolutionConstraints(resValue) {
    switch (resValue) {
        case "144": return { width: { ideal: 256 }, height: { ideal: 144 } };
        case "240": return { width: { ideal: 426 }, height: { ideal: 240 } };
        case "360": return { width: { ideal: 640 }, height: { ideal: 360 } };
        case "480": return { width: { ideal: 854 }, height: { ideal: 480 } };
        case "720": return { width: { ideal: 1280 }, height: { ideal: 720 } };
        case "1080": return { width: { ideal: 1920 }, height: { ideal: 1080 } };
        default: return { width: { ideal: 854 }, height: { ideal: 480 } };
    }
}

// تشغيل الكاميرا
async function initCamera() {
    try {
        if (localStream) {
            localStream.getTracks().forEach(t => t.stop());
        }

        const constraints = {
            video: {
                facingMode: useFrontCamera ? "user" : "environment",
                width: currentResolution.width,
                height: currentResolution.height
            },
            audio: true
        };

        localStream = await navigator.mediaDevices.getUserMedia(constraints);
        localVideo.srcObject = localStream;
        localVideo.muted = true;
        localVideo.style.transform = useFrontCamera ? "scaleX(-1)" : "scaleX(1)";

        const audioTrack = localStream.getAudioTracks()[0];
        if (audioTrack) audioTrack.enabled = !isMuted;

        console.log("✅ الكاميرا تعمل بالدقة:", resolutionSelect.value);
        return localStream;
    } catch (err) {
        console.error("❌ خطأ في الكاميرا:", err);
        alert("خطأ في تشغيل الكاميرا: " + err.message);
        throw err;
    }
}
initCamera();

// تحديث مسارات الفيديو والصوت في المكالمة
async function updateVideoTrackInCall() {
    if (currentCall && currentCall.peerConnection && localStream) {
        const videoTrack = localStream.getVideoTracks()[0];
        if (!videoTrack) return;
        const senders = currentCall.peerConnection.getSenders();
        const videoSender = senders.find(s => s.track && s.track.kind === "video");
        if (videoSender) {
            try {
                await videoSender.replaceTrack(videoTrack);
                console.log("✅ تم تحديث مسار الفيديو");
            } catch (err) {
                console.error("❌ فشل تحديث مسار الفيديو:", err);
            }
        }
    }
}

async function updateAudioTrackInCall() {
    if (currentCall && currentCall.peerConnection && localStream) {
        const audioTrack = localStream.getAudioTracks()[0];
        if (!audioTrack) return;
        const senders = currentCall.peerConnection.getSenders();
        const audioSender = senders.find(s => s.track && s.track.kind === "audio");
        if (audioSender) {
            try {
                await audioSender.replaceTrack(audioTrack);
                console.log("✅ تم تحديث مسار الصوت");
            } catch (err) {
                console.error("❌ فشل تحديث مسار الصوت:", err);
            }
        }
    }
}

// أحداث تغيير الدقة وقلب الكاميرا وكتم الصوت
resolutionSelect.addEventListener("change", async function(e) {
    currentResolution = getResolutionConstraints(e.target.value);
    try {
        await initCamera();
        await updateVideoTrackInCall();
        await updateAudioTrackInCall();
    } catch (err) {
        console.error("فشل تغيير الدقة:", err);
    }
});

flipBtn.addEventListener("click", async function() {
    useFrontCamera = !useFrontCamera;
    try {
        await initCamera();
        await updateVideoTrackInCall();
        await updateAudioTrackInCall();
    } catch (err) {
        console.error("فشل قلب الكاميرا:", err);
    }
});

muteBtn.addEventListener("click", function() {
    if (!localStream) return;
    const audioTrack = localStream.getAudioTracks()[0];
    if (audioTrack) {
        isMuted = !isMuted;
        audioTrack.enabled = !isMuted;
        muteBtn.innerText = isMuted ? "🔇" : "🔊";
        muteBtn.classList.toggle("muted", isMuted);
        console.log("🔊 حالة كتم الصوت:", isMuted ? "مكتوم" : "فعال");

        if (currentCall && currentCall.peerConnection) {
            const senders = currentCall.peerConnection.getSenders();
            const audioSender = senders.find(s => s.track && s.track.kind === "audio");
            if (audioSender) {
                audioSender.replaceTrack(audioTrack).catch(e => console.error("فشل تحديث مسار الصوت:", e));
            }
        }
    }
});

// أحداث PeerJS
peer.on("open", function(id) {
    myPeerId = id;
    myIdSpan.innerText = id;
    console.log("✅ معرفك:", id);

    const userStatusRef = onlineRef.child(myPeerId);
    userStatusRef.set({
        name: user.name,
        age: user.age,
        lastSeen: firebase.database.ServerValue.TIMESTAMP
    });

    userStatusRef.onDisconnect().remove();

    heartbeatInterval = setInterval(function() {
        userStatusRef.update({ lastSeen: firebase.database.ServerValue.TIMESTAMP });
    }, 10000);
});

peer.on("error", function(err) {
    console.error("❌ خطأ PeerJS:", err);
    alert("خطأ في الاتصال: " + err.type);
});

peer.on("call", function(call) {
    console.log("📞 مكالمة واردة من:", call.peer);

    if (!localStream) {
        alert("الكاميرا لم تبدأ بعد");
        return;
    }

    if (currentCall) {
        currentCall.close();
        if (currentConnection) currentConnection.close();
    }

    call.answer(localStream);

    call.on("stream", function(remoteStream) {
        console.log("✅ تم استقبال بث الفيديو");
        remoteVideo.srcObject = remoteStream;
        remoteVideo.play().catch(e => console.error(e));
    });

    call.on("close", function() {
        console.log("🔚 انتهت المكالمة");
        remoteVideo.srcObject = null;
        if (endCallBtn) endCallBtn.classList.add("hidden");
        currentCall = null;
        currentCallPeerId = null;
    });

    currentCall = call;
    currentCallPeerId = call.peer;
    if (endCallBtn) endCallBtn.classList.remove("hidden");

    const conn = peer.connect(call.peer);
    conn.on("open", function() {
        console.log("💬 اتصال دردشة مفتوح مع:", call.peer);
        currentConnection = conn;
    });
    conn.on("data", function(data) {
        displayMessage(data, "other");
    });
});

peer.on("connection", function(conn) {
    console.log("💬 اتصال دردشة واردة من:", conn.peer);
    conn.on("data", function(data) {
        displayMessage(data, "other");
    });
    currentConnection = conn;
});

// قائمة المتصلين
onlineRef.on("value", function(snapshot) {
    const users = snapshot.val();
    onlineListDiv.innerHTML = "";

    if (!users) {
        onlineListDiv.innerHTML = "<span class='online-list-placeholder'>لا يوجد متصلون</span>";
        return;
    }

    const now = Date.now();
    let count = 0;

    for (const key in users) {
        if (key === myPeerId) continue;

        const u = users[key];
        if (u.lastSeen && (now - u.lastSeen < 30000)) {
            count++;
            const btn = document.createElement("button");
            btn.className = "user-btn";
            if (key === currentCallPeerId) btn.classList.add("active");
            btn.textContent = u.name + " (" + (u.age || "?") + ")";
            btn.onclick = (function(pid) {
                return function() { toggleCall(pid); };
            })(key);
            onlineListDiv.appendChild(btn);
        }
    }

    if (count === 0) {
        onlineListDiv.innerHTML = "<span class='online-list-placeholder'>لا يوجد متصلون آخرون</span>";
    }
});

// دالة الاتصال
function toggleCall(peerId) {
    if (!localStream) {
        alert("الكاميرا لم تبدأ بعد");
        return;
    }

    if (currentCall && currentCallPeerId === peerId) {
        console.log("🔚 إنهاء المكالمة مع:", peerId);
        currentCall.close();
        if (currentConnection) currentConnection.close();
        currentCall = null;
        currentConnection = null;
        currentCallPeerId = null;
        remoteVideo.srcObject = null;
        if (endCallBtn) endCallBtn.classList.add("hidden");
        updateOnlineList();
    } else {
        console.log("📞 بدء مكالمة مع:", peerId);
        if (currentCall) {
            currentCall.close();
            if (currentConnection) currentConnection.close();
        }

        currentCall = peer.call(peerId, localStream);
        currentCallPeerId = peerId;

        currentCall.on("stream", function(remoteStream) {
            console.log("✅ تم استقبال بث الفيديو من:", peerId);
            remoteVideo.srcObject = remoteStream;
            remoteVideo.play().catch(e => console.error(e));
        });

        currentCall.on("close", function() {
            console.log("🔚 انتهت المكالمة مع:", peerId);
            remoteVideo.srcObject = null;
            currentCall = null;
            currentConnection = null;
            currentCallPeerId = null;
            if (endCallBtn) endCallBtn.classList.add("hidden");
        });

        currentCall.on("error", function(err) {
            console.error("❌ خطأ في المكالمة:", err);
            alert("فشل الاتصال");
            currentCall = null;
            currentCallPeerId = null;
        });

        currentConnection = peer.connect(peerId);
        currentConnection.on("open", function() {
            console.log("💬 اتصال دردشة مفتوح مع:", peerId);
        });
        currentConnection.on("data", function(data) {
            displayMessage(data, "other");
        });

        if (endCallBtn) endCallBtn.classList.remove("hidden");
    }
}

function updateOnlineList() {
    onlineRef.once("value");
}

// الدردشة
function displayMessage(text, sender) {
    const msg = document.createElement("div");
    msg.className = "message" + (sender === "me" ? " me" : "");
    msg.innerText = (sender === "me" ? "أنا: " : "صديق: ") + text;
    messagesDiv.appendChild(msg);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

sendBtn.addEventListener("click", function() {
    const text = chatInput.value.trim();
    if (text === "") return;

    displayMessage(text, "me");

    if (currentConnection && currentConnection.open) {
        currentConnection.send(text);
        console.log("📤 تم إرسال الرسالة:", text);
    } else {
        alert("لا يوجد اتصال دردشة نشط");
    }

    chatInput.value = "";
});

chatInput.addEventListener("keypress", function(e) {
    if (e.key === "Enter") sendBtn.click();
});

// زر إنهاء المكالمة
if (endCallBtn) {
    endCallBtn.addEventListener("click", function() {
        if (currentCall) {
            currentCall.close();
            if (currentConnection) currentConnection.close();
            currentCall = null;
            currentConnection = null;
            currentCallPeerId = null;
            remoteVideo.srcObject = null;
            endCallBtn.classList.add("hidden");
        }
    });
}

// الإيموجي
emojiBtn.addEventListener("click", function() {
    emojiPicker.classList.toggle("hidden");
});
emojis.forEach(function(emo) {
    emo.addEventListener("click", function() {
        chatInput.value += emo.innerText;
        emojiPicker.classList.add("hidden");
        chatInput.focus();
    });
});

// تسجيل الخروج
if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        logoutDialog.classList.remove("hidden");
    });
}

confirmLogoutBtn.addEventListener("click", function() {
    if (myPeerId) onlineRef.child(myPeerId).remove();
    if (heartbeatInterval) clearInterval(heartbeatInterval);
    if (localStream) localStream.getTracks().forEach(t => t.stop());
    if (peer) peer.destroy();
    logout();
});

cancelLogoutBtn.addEventListener("click", function() {
    logoutDialog.classList.add("hidden");
});

logoutDialog.addEventListener("click", function(e) {
    if (e.target === logoutDialog) logoutDialog.classList.add("hidden");
});

suspendedDialog.addEventListener("click", function(e) {
    if (e.target === suspendedDialog) suspendedDialog.classList.add("hidden");
});

if (suspendedOkBtn) {
    suspendedOkBtn.addEventListener("click", function() {
        suspendedDialog.classList.add("hidden");
        logout();
    });
}