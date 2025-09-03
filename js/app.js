// app.js - 核心应用逻辑
const app = {
    isLoggedIn: false,
    currentPage: 'create',
    currentVideoId: null,
    currentTaskId: null,
    loadedStylesheets: [], // 跟踪当前加载的特定页面样式表
    
    // 初始化应用
    init: async function() {
        // 加载初始页面
        this.loadPage('create');
        
        // 检查登录状态
        await this.checkAuthStatus();
        
        // 处理可能的认证重定向
        if (window.Auth) {
            await Auth.handleRedirectResult();
        }

        // 加载用户设置
        if (window.UserSettings) {
            UserSettings.loadSettings();
        }
    },

    // 动态加载页面样式
    loadPageStyles: function(pageName) {
        // 清除之前页面的样式
        this.unloadPreviousStyles();
        
        // 根据页面名加载特定样式
        if (pageName) {
            const stylesheet = document.createElement('link');
            stylesheet.rel = 'stylesheet';
            stylesheet.href = `css/${pageName}.css`;
            stylesheet.id = `${pageName}-stylesheet`;
            document.head.appendChild(stylesheet);
            this.loadedStylesheets.push(stylesheet);
        }
    },
    
    // 卸载之前加载的特定页面样式
    unloadPreviousStyles: function() {
        // 移除所有之前加载的特定页面样式
        this.loadedStylesheets.forEach(stylesheet => {
            if (stylesheet && stylesheet.parentNode) {
                stylesheet.parentNode.removeChild(stylesheet);
            }
        });
        this.loadedStylesheets = [];
    },

    // 加载页面内容
    loadPage: function(pageName, params = {}) {
        if (!pageName) return;
        
        const contentContainer = document.getElementById('content-container');
        
        // 如果尝试访问个人中心但未登录，则重定向到登录页
        if (pageName === 'profile' && !this.isLoggedIn) {
            pageName = 'auth';
        }
        
        // 更新当前页面
        this.currentPage = pageName;
        
        // 加载页面特定的CSS样式
        this.loadPageStyles(pageName);
        
        // 设置活动导航项
        this.updateActiveNavItem();
        
        // 显示加载动画
        contentContainer.innerHTML = '<div class="loader-container" style="display:flex;justify-content:center;align-items:center;height:100%"><span class="loader"></span></div>';
        
        // 加载页面内容
        fetch(`pages/${pageName}.html`)
            .then(response => response.text())
            .then(html => {
                contentContainer.innerHTML = html;
                
                // 页面加载后的初始化逻辑
                this.initPageSpecific(pageName, params);
                
                // 重新绑定公告点击事件
                this.bindAnnouncementEvents();
                
                // 添加淡入动画
                contentContainer.classList.add('fade-in');
            })
            .catch(error => {
                toast.error('加载页面失败:', error);
                contentContainer.innerHTML = '<div class="error-message">页面加载失败，请刷新重试</div>';
            });
            
        // 触发自定义事件
        const pageLoadedEvent = new CustomEvent('pageLoaded', { 
            detail: { page: pageName, params: params } 
        });
        document.dispatchEvent(pageLoadedEvent);
    },

    // 根据页面类型初始化特定页面
    initPageSpecific: function(pageName, params) {
        switch(pageName) {
            case 'create':
                if (window.CreatePage) CreatePage.init();
                break;
            case 'list':
                if (window.VideoList) VideoList.init();
                break;
            case 'detail':
                if (window.VideoDetail) VideoDetail.init(params.videoId);
                break;
            case 'progress':
                if (window.ProgressTracker) ProgressTracker.init(params.taskId);
                break;
            case 'auth':
                if (window.Auth) Auth.initAuthPage();
                break;
            case 'profile':
                if (window.ProfileManager) ProfileManager.init();
                break;
            case 'recharge':
                if (window.RechargeManager) RechargeManager.init();
                break;
            case 'scores':
                if (window.ScoresManager) ScoresManager.init();
                break;
            case 'error':
                if (window.ErrorDetail) ErrorDetail.init(params.videoId);
                break;
        }
    },
    
    // 绑定公告点击事件
    bindAnnouncementEvents: function() {
        const announcementBanner = document.getElementById('announcement-banner');
        if (announcementBanner) {
            // 移除之前的事件监听器（如果有的话）
            announcementBanner.replaceWith(announcementBanner.cloneNode(true));
            const newAnnouncementBanner = document.getElementById('announcement-banner');
            
            newAnnouncementBanner.addEventListener('click', () => {
                const link = newAnnouncementBanner.getAttribute('data-link');
                if (link) {
                    console.log('正在打开公告链接:', link);
                    window.open(link, '_blank', 'noopener,noreferrer');
                } else {
                    console.warn('公告被点击，但未设置跳转链接');
                }
            });
        }
    },
    
    // 更新活动导航项
    updateActiveNavItem: function() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            
            // 特殊处理：个人中心和登录/注册使用同一个导航项
            if (this.currentPage === 'profile' && item.dataset.page === 'auth') {
                item.classList.add('active');
            } 
            // 特殊处理：视频详情页面和错误页面，激活列表导航项
            else if ((this.currentPage === 'detail' || this.currentPage === 'error') && item.dataset.page === 'list') {
                item.classList.add('active');
            }
            // 常规匹配
            else if (item.dataset.page === this.currentPage) {
                item.classList.add('active');
            }
        });
    },
    
    // 检查登录状态
    checkAuthStatus: async function() {
        // 使用 Auth 模块检查登录状态
        if (window.Auth) {
            try {
                this.isLoggedIn = await Auth.checkAuthStatus();
                this.updateAuthNavItem();
            } catch (error) {
                console.error('检查登录状态失败:', error);
                this.isLoggedIn = false;
                this.updateAuthNavItem();
            }
        } else {
            console.error('Auth 模块未加载');
        }
    },
    
    // 更新认证导航项显示
    updateAuthNavItem: function() {
        const authNavItem = document.getElementById('auth-nav-item');
        
        if (this.isLoggedIn) {
            // 已登录，显示为"个人中心"
            authNavItem.querySelector('span').textContent = '个人中心';
            authNavItem.querySelector('.tooltip').textContent = '查看个人信息';
            authNavItem.dataset.page = 'profile';
        } else {
            // 未登录，显示为"登录/注册"
            authNavItem.querySelector('span').textContent = '登录/注册';
            authNavItem.querySelector('.tooltip').textContent = '账户管理';
            authNavItem.dataset.page = 'auth';
        }
    },

    // 处理登录成功
    handleLoginSuccess: function(credentials) {
        this.isLoggedIn = true;
        this.userContact = credentials.contactValue;
        this.updateAuthNavItem();
        this.loadPage('profile');
    },
    
    // 处理退出登录
    handleLogout: async function() {
        if (window.Auth) {
            try {
                const success = await Auth.logout();
                if (success) {
                    this.isLoggedIn = false;
                    this.updateAuthNavItem();
                    this.loadPage('auth');
                    toast.success('已退出登录');
                } else {
                    toast.error('退出登录失败');
                }
            } catch (error) {
                console.error('退出登录失败:', error);
                toast.error('退出登录失败: ' + (error.message || '未知错误'));
            }
        }
    }
};

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    app.init().catch(error => {
        console.error('应用初始化失败:', error);
    });
});

// 将app对象挂载到全局window对象，以便其他模块可以访问
window.app = app;