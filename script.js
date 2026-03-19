// ==========================================
// 1. ضع رابط التطبيق (Apps Script) الجديد هنا !!!
// ==========================================
const scriptURL = 'https://script.google.com/macros/s/AKfycbymqS5mS6uofBqb9u5FCqrOH13Llh6mJmiCa-vETP6Bi5Jl_98I0s_5YS2u5oBtjeyu/exec'; 

// ==========================================
// 2. إدارة الوضع الليلي/النهاري 
// ==========================================
const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
const currentTheme = localStorage.getItem('theme');

if (currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'dark' && toggleSwitch) toggleSwitch.checked = true;
}

function switchTheme(e) {
    if (e.target.checked) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    }    
}
if(toggleSwitch) toggleSwitch.addEventListener('change', switchTheme, false);

// ==========================================
// 3. تعريف النماذج والأزرار المتغيرة
// ==========================================
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const verifyForm = document.getElementById('verify-form'); 

const showRegisterBtn = document.getElementById('show-register');
const showLoginBtn = document.getElementById('show-login');
const backToRegisterBtn = document.getElementById('back-to-register'); 

const errorMsg = document.getElementById('error-message');
const loginErrorMsg = document.getElementById('login-error-message');
const verifyErrorMsg = document.getElementById('verify-error-message');
const verifyTextInfo = verifyForm ? verifyForm.querySelector('p') : null; 

// متغيرات مؤقتة لحفظ البيانات بين النماذج (تمت إضافة tempUserAge)
let tempUserName = "";
let tempUserEmail = ""; 
let tempUserAge = "";     // <-- جديد: تخزين العمر مؤقتاً
let generatedOTP = ""; 

// دالة للتبديل بين النماذج
function switchForms(formToHide, formToShow) {
    formToHide.classList.remove('form-active');
    formToHide.classList.add('form-hidden');
    formToShow.classList.remove('form-hidden');
    formToShow.classList.add('form-active');
}

// أزرار التنقل بين النماذج
if(showRegisterBtn) showRegisterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    loginErrorMsg.style.display = 'none';
    switchForms(loginForm, registerForm);
});

if(showLoginBtn) showLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    errorMsg.style.display = 'none';
    switchForms(registerForm, loginForm);
});

if(backToRegisterBtn) backToRegisterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    verifyErrorMsg.style.display = 'none'; 
    switchForms(verifyForm, registerForm);
});

// ==========================================
// 4. برمجة تسجيل الدخول (معدلة لاستخراج الاسم والعمر من الاستجابة)
// ==========================================
// قسم تسجيل الدخول (معدل لاستخراج الاسم والعمر)
if(loginForm) loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    loginErrorMsg.style.display = 'none';
    
    const loginEmail = document.getElementById('login-email').value;
    const loginPassword = document.getElementById('login-password').value;
    const loginBtn = document.getElementById('login-btn');
    
    const originalText = loginBtn.innerText;
    loginBtn.innerText = 'جاري التحقق...';
    loginBtn.disabled = true;

    const formData = new FormData();
    formData.append('action', 'login'); 
    formData.append('email', loginEmail);
    formData.append('password', loginPassword);

    fetch(scriptURL, { method: 'POST', body: formData })
        .then(response => response.text())
        .then(result => {
            loginBtn.innerText = originalText;
            loginBtn.disabled = false;
            
            if (result.startsWith('Success')) {
                // التنسيق: Success|الاسم|العمر|الرسالة
                const parts = result.split('|');
                const userName = parts[1] || 'مستخدم';
                const userAge = parts[2] || '?';
                const serverMessage = parts[3] || '';
                
                localStorage.setItem('userLoggedIn', 'true');
                localStorage.setItem('userEmail', loginEmail);
                localStorage.setItem('userName', userName);
                localStorage.setItem('userAge', userAge);
                
                // يمكنك تخزين الرسالة إذا أردت
                // localStorage.setItem('serverMessage', serverMessage);
                
                window.location.href = 'profile.html'; 
            } else if (result === 'Banned') {
                loginErrorMsg.innerText = 'عذراً، هذا الحساب محظور من قبل الإدارة.';
                loginErrorMsg.style.display = 'block';
            } else if (result === 'Suspended') {
                loginErrorMsg.innerText = 'حسابك معلق مؤقتاً. يرجى الانتظار 5 دقائق والمحاولة مرة أخرى.';
                loginErrorMsg.style.display = 'block';
            } else if (result === 'Invalid') {
                loginErrorMsg.innerText = 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
                loginErrorMsg.style.display = 'block';
            } else {
                loginErrorMsg.innerText = 'حدث خطأ غير معروف في النظام، جرب لاحقاً.';
                loginErrorMsg.style.display = 'block';
            }
        })
        .catch(error => {
            loginBtn.innerText = originalText;
            loginBtn.disabled = false;
            loginErrorMsg.innerText = 'خطأ في الاتصال بالخادم. تحقق من الإنترنت.';
            loginErrorMsg.style.display = 'block';
        });
});

// ==========================================
// 5. برمجة إنشاء حساب جديد (تمت إضافة تخزين العمر المؤقت)
// ==========================================
if(registerForm) registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.style.display = 'none';
    
    const regPassword = document.getElementById('reg-password').value;
    const regConfirmPassword = document.getElementById('reg-confirm-password').value;
    const regAge = document.getElementById('reg-age').value;
    const regName = document.getElementById('reg-name').value;
    const regEmail = document.getElementById('reg-email').value;

    // التحقق من تطابق كلمات المرور والعمر
    if (regPassword !== regConfirmPassword) {
        errorMsg.innerText = 'عذراً، كلمتا المرور غير متطابقتين!';
        errorMsg.style.display = 'block';
        return; 
    }

    if (parseInt(regAge) > 60) {
        errorMsg.innerText = 'عذراً، العمر يجب ألا يتجاوز 60 عاماً.';
        errorMsg.style.display = 'block';
        return;
    }

    generatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
    tempUserName = regName;
    tempUserEmail = regEmail; 
    tempUserAge = regAge;   // <-- تخزين العمر مؤقتاً

    const formData = new FormData();
    formData.append('action', 'register'); 
    formData.append('name', regName);
    formData.append('age', regAge);
    formData.append('email', regEmail);
    formData.append('password', regPassword);
    formData.append('otp', generatedOTP);

    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerText;
    submitBtn.innerText = 'جاري إرسال الرمز...';
    submitBtn.disabled = true;

    fetch(scriptURL, { method: 'POST', body: formData })
        .then(response => response.text())
        .then(result => {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
            
            if (result.startsWith('Success')) {
                if(verifyTextInfo) verifyTextInfo.innerText = `لقد أرسلنا رمز تحقق مكون من 6 أرقام إلى: ${regEmail}`;
                switchForms(registerForm, verifyForm);
            } else if (result === 'EmailExists') {
                errorMsg.innerText = 'عذراً، هذا البريد الإلكتروني مسجل لدينا بالفعل!';
                errorMsg.style.display = 'block';
            } else {
                errorMsg.innerText = 'حدث خطأ. يرجى التأكد من كتابة البيانات بشكل صحيح.';
                errorMsg.style.display = 'block';
            }
        })
        .catch(error => {
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
            errorMsg.innerText = 'حدث خطأ في الاتصال بالسيرفر.';
            errorMsg.style.display = 'block';
        });
});

// ==========================================
// 6. التحقق من الرمز والدخول (تمت إضافة تخزين العمر)
// ==========================================
if(verifyForm) verifyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    verifyErrorMsg.style.display = 'none';
    
    const verifyCodeInput = document.getElementById('verify-code').value;
    
    if (verifyCodeInput === generatedOTP) {
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userName', tempUserName);
        localStorage.setItem('userEmail', tempUserEmail);
        localStorage.setItem('userAge', tempUserAge); // <-- تخزين العمر
        
        alert('تم تأكيد حسابك بنجاح!');
        window.location.href = 'profile.html'; 
    } else {
        verifyErrorMsg.innerText = 'رمز التحقق غير صحيح، حاول مرة أخرى.';
        verifyErrorMsg.style.display = 'block';
    }
});