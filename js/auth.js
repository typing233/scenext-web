// 初始化Supabase客户端
const supabase = window.supabaseClient;
// 认证相关功能模块
const Auth = {
    // 验证手机号格式
    isValidPhone: function(phone) {
        return /^1[3-9]\d{9}$/.test(phone);
    },
    
    // 验证邮箱格式
    isValidEmail: function(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    
    // 验证码倒计时
    startCountdown: function(button, seconds) {
        button.disabled = true;
        button.textContent = `${seconds}s`;
        
        const timer = setInterval(() => {
            seconds--;
            button.textContent = `${seconds}s`;
            
            if (seconds <= 0) {
                clearInterval(timer);
                button.textContent = '获取验证码';
                button.disabled = false;
            }
        }, 1000);
        
        return timer;
    },
    
    // 初始化认证页面
    initAuthPage: function() {
        // 保留手机号相关元素
        const phoneInputGroup = document.getElementById('phone-input-group');
        const phoneInput = document.getElementById('phone-input');
        const sendCodeBtn = document.getElementById('send-code-btn');
        const authForm = document.getElementById('auth-form');
        const authSubmitBtn = document.getElementById('auth-submit-btn');
        
        // 邮箱切换相关代码已移除
        
        // 发送验证码
        if (sendCodeBtn) {
            sendCodeBtn.addEventListener('click', async () => {
                // 现在只处理手机号
                let contactValue = phoneInput.value;
                
                if (!contactValue) {
                    toast.warning('请输入手机号');
                    return;
                }
                
                // 验证格式
                if (!this.isValidPhone(contactValue)) {
                    toast.error('请输入正确的手机号码');
                    return;
                }
                
                // 添加国际区号前缀
                contactValue = '+86' + contactValue;
                
                // 发送验证码逻辑
                sendCodeBtn.disabled = true;
                sendCodeBtn.textContent = '发送中...';
                
                try {
                    const { error } = await supabase.auth.signInWithOtp({
                        phone: contactValue
                    });
               
                    if (error) throw error;
                    
                    this.startCountdown(sendCodeBtn, 60);
                    toast.success('验证码已发送至手机');
                } catch (error) {
                    console.error('发送验证码失败:', error);
                    toast.error('发送验证码失败: ' + (error.message || '未知错误'));
                    sendCodeBtn.disabled = false;
                    sendCodeBtn.textContent = '获取验证码';
                }
            });
        }
        
        // 登录按钮点击事件
        if (authSubmitBtn) {
            authSubmitBtn.addEventListener('click', async () => {
                // 现在只处理手机号
                let contactValue = phoneInput.value;
                const verificationCode = document.getElementById('verification-code').value;
                const agreementCheckbox = document.getElementById('agreement-checkbox');
                
                // 验证输入
                if (!contactValue) {
                    toast.warning('请输入手机号');
                    return;
                }
                
                if (!verificationCode) {
                    toast.warning('请输入验证码');
                    return;
                }
                
                // 检查是否同意服务条款和隐私政策
                if (!agreementCheckbox || !agreementCheckbox.checked) {
                    toast.warning('请阅读并同意服务条款和隐私政策');
                    // 高亮显示复选框，提醒用户注意
                    agreementCheckbox.parentElement.classList.add('highlight');
                    setTimeout(() => {
                        agreementCheckbox.parentElement.classList.remove('highlight');
                    }, 2000);
                    return;
                }
                
                // 验证格式
                if (!this.isValidPhone(contactValue)) {
                    toast.error('请输入正确的手机号码');
                    return;
                }
                
                // 添加国际区号前缀
                contactValue = '+86' + contactValue;
                
                // 构建登录凭据
                const credentials = {
                    contactType: 'phone',
                    contactValue: contactValue,
                    verificationCode: verificationCode
                };
                
                // 显示加载状态
                const originalButtonText = authSubmitBtn.textContent;
                authSubmitBtn.disabled = true;
                authSubmitBtn.textContent = '登录中...';
                
                try {
                    // 使用 Supabase 验证 OTP
                    const { data, error } = await this.login(credentials);
                    
                    if (error) {
                        toast.error('登录失败: ' + error.message);
                        authSubmitBtn.disabled = false;
                        authSubmitBtn.textContent = originalButtonText;
                        return;
                    }
                    
                    toast.success('登录成功');
                    
                    // 调用主应用的登录成功处理函数
                    if (window.app) {
                        window.app.handleLoginSuccess(credentials);
                    }
                    
                    // 重置按钮状态 - 这里添加了重置按钮状态的代码
                    authSubmitBtn.disabled = false;
                    authSubmitBtn.textContent = originalButtonText;
                } catch (error) {
                    console.error('登录失败:', error);
                    toast.error('登录失败: ' + (error.message || '未知错误'));
                    authSubmitBtn.disabled = false;
                    authSubmitBtn.textContent = originalButtonText;
                }
            });
        }
    },
    
    // 检查登录状态
    checkAuthStatus: async function() {
        try {
            const { data, error } = await supabase.auth.getSession();
            
            if (error) {
                console.error('获取会话状态失败:', error);
                return false;
            }
            localStorage.setItem('access_token', data.session.access_token);
            return !!data.session;
        } catch (error) {
            console.error('检查登录状态失败:', error);
            return false;
        }
    },
    
    // 使用验证码登录
    login: async function(credentials) {
        try {
            const { contactType, contactValue, verificationCode } = credentials;
            
            // 使用 Supabase 验证 OTP
            let result;
            
            if (contactType === 'phone') {
                result = await supabase.auth.verifyOtp({
                    phone: contactValue,
                    token: verificationCode,
                    type: 'sms'
                });
            } else {
                result = await supabase.auth.verifyOtp({
                    email: contactValue,
                    token: verificationCode,
                    type: 'email'
                });
            }
            
            // 检查是否有错误
            if (result.error) {
                throw result.error;
            }
            
            // 存储用户联系方式，用于显示
            if (result.data?.user) {
                localStorage.setItem('userContact', contactValue);
            }
            
            return result;
        } catch (error) {
            console.error('验证OTP失败:', error);
            throw error;
        }
    },
    
    // 退出登录
    logout: async function() {
        try {
            const { error } = await supabase.auth.signOut();
            
            if (error) {
                console.error('退出登录失败:', error);
                return false;
            }
            
            // 清除本地存储的用户联系方式
            localStorage.removeItem('userContact');
            
            return true;
        } catch (error) {
            console.error('退出登录失败:', error);
            return false;
        }
    },
    
    // 获取当前用户信息
    getCurrentUser: async function() {
        try {
            const { data, error } = await supabase.auth.getUser();
            
            if (error) {
                console.error('获取用户信息失败:', error);
                return null;
            }
            
            // 获取本地存储的联系方式（可能是手机号或邮箱）
            const contact = localStorage.getItem('userContact');
            
            return {
                id: data.user?.id,
                email: data.user?.email,
                phone: data.user?.phone,
                contact: contact || data.user?.email || data.user?.phone,
                createdAt: data.user?.created_at ? new Date(data.user.created_at) : null,
                lastSignInAt: data.user?.last_sign_in_at ? new Date(data.user.last_sign_in_at) : null
            };
        } catch (error) {
            console.error('获取用户信息失败:', error);
            return null;
        }
    },
    
    // 处理重定向回来的验证结果
    handleRedirectResult: async function() {
        try {
            const { data, error } = await supabase.auth.getSession();
            
            if (error) {
                console.error('获取会话失败:', error);
                return;
            }
            
            // 如果有会话但当前显示登录页，则重定向到个人中心
            if (data.session && window.app && window.app.currentPage === 'auth') {
                toast.success('您已登录');
                window.app.isLoggedIn = true;
                window.app.updateAuthNavItem();
                window.app.loadPage('profile');
            }
        } catch (error) {
            console.error('处理重定向结果失败:', error);
        }
    }
};

// 导出模块
window.Auth = Auth;
