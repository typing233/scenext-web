// profileManager.js - 用户资料和设置管理
const ProfileManager = {
    // 初始化个人中心页面
    init: async function() {
        // 显示当前用户信息
        await this.loadUserInfo();
        
        // 绑定积分充值点击事件
        const pointsRechargeCard = document.querySelector('.points-recharge');
        if (pointsRechargeCard) {
            pointsRechargeCard.addEventListener('click', () => {
                app.loadPage('recharge');
            });
        }
        
        // 绑定积分记录点击事件
        const pointsRecordCard = document.querySelector('.points-record');
        if (pointsRecordCard) {
            pointsRecordCard.addEventListener('click', () => {
                app.loadPage('scores');
            });
        }
        
        // 绑定更换手机号点击事件 - 修改为新的按钮ID
        const changePhoneBtn = document.getElementById('change-phone-btn');
        if (changePhoneBtn) {
            changePhoneBtn.addEventListener('click', () => {
                this.showPhoneChangeModal();
            });
        }
        
        // 初始化用户设置面板
        if (window.UserSettings) {
            UserSettings.initSettingsUI();
        }
          // 绑定退出登录事件
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                app.handleLogout();
            });
        }
        
        
        // 初始化API KEY管理功能
        if (window.ApiKeyManager) {
            ApiKeyManager.init();
        }
        
        // 延迟初始化手机号更换模态框事件，确保DOM已完全加载
        setTimeout(() => {
            this.initPhoneChangeModalEvents();
        }, 100);
    },
    
    // 加载用户信息
    loadUserInfo: async function() {
        const userPhone = document.getElementById('user-phone');
        const userPoints = document.getElementById('user-points');
        
        // 获取用户信息
        if (window.Auth) {
            try {
                const user = await Auth.getCurrentUser();
                if (user) {
                    // 格式化显示手机号，隐藏中间部分
                    let displayPhone = user.contact || '';
                    if (displayPhone.startsWith('+86')) {
                        displayPhone = displayPhone.substring(3); // 移除+86前缀
                    }
                    if (displayPhone.length === 11) {
                        displayPhone = displayPhone.substring(0, 3) + '****' + displayPhone.substring(7);
                    }
                    userPhone.textContent = displayPhone;
                    
                    // 获取用户积分
                    await this.fetchUserPoints(user.id);
                } else {
                    userPhone.textContent = '未登录';
                    toast.error('获取用户信息失败');
                    setTimeout(() => app.loadPage('auth'), 1500);
                }
            } catch (error) {
                console.error('获取用户信息失败:', error);
                userPhone.textContent = '获取失败';
                toast.error('获取用户信息失败');
            }
        }
    },
    
    // 获取用户积分
    fetchUserPoints: async function(userId) {
        const userPoints = document.getElementById('user-points');
        try {
            // 从Supabase获取积分信息
            const { data, error } = await supabase
                .from('scores')
                .select('balance')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(1);
                
            if (error) throw error;
            
            if (data && data.length > 0) {
                userPoints.textContent = data[0].balance;
            } else {
                userPoints.textContent = '0';
            }
        } catch (error) {
            console.error('获取用户积分失败:', error);
            userPoints.textContent = '--';
            toast.error('获取积分信息失败');
        }
    },
    
    // 显示手机号更换模态框
    showPhoneChangeModal: function() {
        // 先移除可能已存在的模态框
        this.removePhoneChangeModal();
        
        // 创建模态框HTML
        const modalHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>更换手机号</h3>
                    <button class="modal-close-btn">×</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>新手机号</label>
                        <div class="input-with-prefix">
                            <div class="input-prefix">+86</div>
                            <input type="tel" class="form-input" id="new-phone-input" placeholder="请输入新手机号" pattern="[0-9]{11}" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>验证码</label>
                        <div class="verification-code-container">
                            <input type="text" class="form-input" id="phone-verification-code" placeholder="验证码" maxlength="6" required>
                            <button type="button" class="verification-code-btn" id="phone-send-code-btn">获取验证码</button>
                        </div>
                    </div>
                    <div id="profile-captcha-container" class="captcha-container"></div>
                </div>
                <div class="modal-footer">
                    <button class="cancel-btn">取消</button>
                    <button class="confirm-btn" id="change-phone-confirm">确认更换</button>
                </div>
            </div>
        `;
        
        // 创建模态框容器
        const modalElement = document.createElement('div');
        modalElement.className = 'phone-change-modal';
        modalElement.id = 'phone-change-modal';
        modalElement.innerHTML = modalHTML;
        
        // 将模态框添加到body
        document.body.appendChild(modalElement);
        
        // 绑定事件
        this.initPhoneChangeModalEvents();
        
        // 使用requestAnimationFrame确保DOM已更新，然后添加active类激活模态框
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modalElement.classList.add('active');
                console.log('添加active类，显示模态框');
            });
        });
    },
    
    // 移除手机号更换模态框
    removePhoneChangeModal: function() {
        const modal = document.getElementById('phone-change-modal');
        if (modal) {
            modal.classList.remove('active');
            
            // 添加延迟移除，以便动画完成
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        }
    },
    
    // 隐藏手机号更换模态框
    hidePhoneChangeModal: function() {
        this.removePhoneChangeModal();
    },
    
    // 初始化手机号更换模态框事件
    initPhoneChangeModalEvents: function() {
        const modal = document.getElementById('phone-change-modal');
        if (!modal) return;
        
        // 关闭按钮事件
        const closeBtn = modal.querySelector('.modal-close-btn');
        const cancelBtn = modal.querySelector('.cancel-btn');
        const confirmBtn = modal.querySelector('#change-phone-confirm');
        const sendCodeBtn = modal.querySelector('#phone-send-code-btn');
        const newPhoneInput = modal.querySelector('#new-phone-input');
        const verificationCodeInput = modal.querySelector('#phone-verification-code');
        const modalOverlay = modal.querySelector('.modal-overlay');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hidePhoneChangeModal();
            });
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hidePhoneChangeModal();
            });
        }
        
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.hidePhoneChangeModal();
                }
            });
        }
        
        // 发送验证码按钮事件
        if (sendCodeBtn && newPhoneInput) {
            sendCodeBtn.addEventListener('click', async () => {
                const phoneNumber = newPhoneInput.value.trim();
                
                // 验证手机号
                if (!phoneNumber) {
                    toast.warning('请输入手机号');
                    return;
                }
                
                if (!Auth.isValidPhone(phoneNumber)) {
                    toast.error('请输入正确的手机号码');
                    return;
                }
                
                // 发送验证码前先进行人机验证
                sendCodeBtn.disabled = true;
                sendCodeBtn.textContent = '验证中...';
                
                try {
                    // 初始化验证码组件
                    const captchaToken = await Auth.initTurnstile('profile-captcha-container');
                    
                    if (!captchaToken) {
                        throw new Error('验证失败，请重试');
                    }
                    
                    // 发送验证码
                    sendCodeBtn.textContent = '发送中...';
                    
                    const contactValue = '+86' + phoneNumber;
                    const { error } = await supabase.auth.signInWithOtp({
                        phone: contactValue,
                        options: {
                            captchaToken: captchaToken
                        }
                    });
                
                    if (error) throw error;
                    
                    // 隐藏验证码
                    const captchaContainer = document.getElementById('profile-captcha-container');
                    if (captchaContainer) {
                        captchaContainer.classList.remove('active');
                        captchaContainer.innerHTML = '';
                    }
                    
                    Auth.startCountdown(sendCodeBtn, 60);
                    toast.success('验证码已发送至手机');
                } catch (error) {
                    console.error('发送验证码失败:', error);
                    toast.error('发送验证码失败: ' + (error.message || '未知错误'));
                    sendCodeBtn.disabled = false;
                    sendCodeBtn.textContent = '获取验证码';
                    
                    // 重置验证码
                    const captchaContainer = document.getElementById('profile-captcha-container');
                    if (captchaContainer) {
                        captchaContainer.classList.remove('active');
                        captchaContainer.innerHTML = '';
                    }
                }
            });
        }
        
        // 确认更换按钮事件
        if (confirmBtn && newPhoneInput && verificationCodeInput) {
            confirmBtn.addEventListener('click', async () => {
                const phoneNumber = newPhoneInput.value.trim();
                const verificationCode = verificationCodeInput.value.trim();
                
                // 验证输入
                if (!phoneNumber) {
                    toast.warning('请输入手机号');
                    return;
                }
                
                if (!Auth.isValidPhone(phoneNumber)) {
                    toast.error('请输入正确的手机号码');
                    return;
                }
                
                if (!verificationCode) {
                    toast.warning('请输入验证码');
                    return;
                }
                
                // 更新手机号
                confirmBtn.disabled = true;
                confirmBtn.textContent = '更新中...';
                
                try {
                    const contactValue = '+86' + phoneNumber;
                    
                    // 先验证OTP
                    const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
                        phone: contactValue,
                        token: verificationCode,
                        type: 'sms'
                    });
                    
                    if (verifyError) throw verifyError;
                    
                    // 验证成功后更新用户手机号
                    const { data, error } = await supabase.auth.updateUser({
                        phone: contactValue
                    });
                    
                    if (error) throw error;
                    
                    // 更新本地存储的联系方式
                    localStorage.setItem('userContact', contactValue);
                    
                    // 重新加载用户信息
                    await this.loadUserInfo();
                    
                    toast.success('手机号更换成功');
                    this.hidePhoneChangeModal();
                } catch (error) {
                    console.error('更新手机号失败:', error);
                    toast.error('更新手机号失败: ' + (error.message || '未知错误'));
                    confirmBtn.disabled = false;
                    confirmBtn.textContent = '确认更换';
                }
            });
        }
    }
};

// 将ProfileManager对象挂载到全局window对象
window.ProfileManager = ProfileManager;