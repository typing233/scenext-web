// 客服功能管理 - 简洁版
class CustomerService {
    constructor() {
        this.csFloatBtn = document.getElementById('cs-float-btn');
        this.csBubble = document.getElementById('cs-bubble');
        this.announcementBanner = document.getElementById('announcement-banner');
        this.init();
    }

    init() {
        this.bindEvents();
        this.addClickOutsideListener();
    }

    bindEvents() {
        // 确保元素存在后再绑定事件
        if (!this.csFloatBtn || !this.csBubble) {
            console.warn('客服元素未找到');
            return;
        }

        // 客服按钮悬停显示气泡
        this.csFloatBtn.addEventListener('mouseenter', () => {
            this.showBubble();
        });

        this.csFloatBtn.addEventListener('mouseleave', () => {
            setTimeout(() => {
                if (!this.csBubble.matches(':hover')) {
                    this.hideBubble();
                }
            }, 100);
        });

        // 气泡悬停保持显示
        this.csBubble.addEventListener('mouseenter', () => {
            this.showBubble();
        });

        this.csBubble.addEventListener('mouseleave', () => {
            this.hideBubble();
        });

        // 移动端点击显示
        this.csFloatBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.innerWidth <= 768) {
                this.toggleBubble();
            }
        });

        // 公告点击跳转（如果存在公告）
        if (this.announcementBanner) {
            this.announcementBanner.addEventListener('click', () => {
                this.handleAnnouncementClick();
            });
        }

        // 阻止气泡内部点击事件冒泡
        this.csBubble.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    showBubble() {
        this.csBubble?.classList.add('show');
    }

    hideBubble() {
        this.csBubble?.classList.remove('show');
    }

    toggleBubble() {
        if (this.csBubble?.classList.contains('show')) {
            this.hideBubble();
        } else {
            this.showBubble();
        }
    }

    // 处理公告点击事件
    handleAnnouncementClick() {
        const link = this.announcementBanner?.getAttribute('data-link');
        if (link) {
            console.log('正在打开链接:', link);
            // 在新标签页打开链接
            window.open(link, '_blank', 'noopener,noreferrer');
        } else {
            // 如果没有设置链接，可以触发默认行为或显示提示
            console.warn('公告被点击，但未设置跳转链接');
        }
    }

    addClickOutsideListener() {
        document.addEventListener('click', (e) => {
            // 如果点击的不是客服相关元素，则隐藏气泡
            if (!this.csFloatBtn?.contains(e.target) && !this.csBubble?.contains(e.target)) {
                this.hideBubble();
            }
        });

        // ESC键关闭气泡
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideBubble();
            }
        });
    }

    // 设置二维码图片
    setQRCode(imageUrl) {
        const qrCodeImg = document.querySelector('.cs-qr-mini');
        if (qrCodeImg) {
            qrCodeImg.src = imageUrl;
            qrCodeImg.alt = '企业微信客服二维码';
        }
    }

    // 更新公告内容和链接
    updateAnnouncement(highlight, description, link) {
        const highlightEl = document.querySelector('.announcement-highlight');
        const descEl = document.querySelector('.announcement-desc');
        
        if (highlightEl) {
            highlightEl.textContent = highlight;
        }
        
        if (descEl) {
            descEl.textContent = description;
        }

        if (link && this.announcementBanner) {
            this.announcementBanner.setAttribute('data-link', link);
        }
    }

    // 设置公告跳转链接
    setAnnouncementLink(link) {
        if (this.announcementBanner) {
            this.announcementBanner.setAttribute('data-link', link);
        }
    }

    // 隐藏公告（虽然用户不能关闭，但可以通过代码控制）
    hideAnnouncement() {
        if (this.announcementBanner) {
            this.announcementBanner.style.display = 'none';
        }
    }

    // 显示公告
    showAnnouncement() {
        if (this.announcementBanner) {
            this.announcementBanner.style.display = 'flex';
        }
    }
}

// 页面加载完成后初始化客服功能
document.addEventListener('DOMContentLoaded', () => {
    const customerService = new CustomerService();
    
    // 如果有企业微信二维码，请在这里设置
    customerService.setQRCode('images/wechat-qr-code.jpg');
});

// 将CustomerService暴露到全局，方便其他脚本调用
window.CustomerService = CustomerService;
