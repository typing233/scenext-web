// 提示组件
const toast = {
    container: null,
    
    // 初始化提示容器
    init: function() {
        // 如果容器已存在，则不重复创建
        if (this.container) return;
        
        // 创建提示容器
        this.container = document.createElement('div');
        this.container.className = 'toast-container';
        document.body.appendChild(this.container);
    },
    
    // 显示提示
    show: function(message, type = 'info', duration = 3000) {
        // 确保容器已初始化
        this.init();
        
        // 创建提示元素
        const toastElement = document.createElement('div');
        toastElement.className = `toast ${type}`;
        
        // 设置图标
        let iconSvg = '';
        switch(type) {
            case 'success':
                iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="white"/></svg>';
                break;
            case 'error':
                iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" fill="white"/></svg>';
                break;
            case 'warning':
                iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 5.99L19.53 19H4.47L12 5.99M12 2L1 21h22L12 2zm1 14h-2v2h2v-2zm0-6h-2v4h2v-4z" fill="white"/></svg>';
                break;
            default:
                iconSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" fill="white"/></svg>';
        }
        
        // 构建提示内容
        toastElement.innerHTML = `
            <div class="toast-icon">${iconSvg}</div>
            <div class="toast-message">${message}</div>
            <button class="toast-close">&times;</button>
            <div class="toast-progress"></div>
        `;
        
        // 添加到容器
        this.container.appendChild(toastElement);
        
        // 设置进度条动画
        const progressBar = toastElement.querySelector('.toast-progress');
        progressBar.style.animation = `shrink ${duration/1000}s linear forwards`;
        
        // 添加关闭按钮事件
        const closeButton = toastElement.querySelector('.toast-close');
        closeButton.addEventListener('click', () => {
            this.dismiss(toastElement);
        });
        
        // 显示提示
        setTimeout(() => {
            toastElement.classList.add('show');
        }, 10);
        
        // 设置自动消失
        setTimeout(() => {
            this.dismiss(toastElement);
        }, duration);
        
        return toastElement;
    },
    
    // 关闭提示
    dismiss: function(toastElement) {
        toastElement.classList.remove('show');
        
        // 移除元素
        setTimeout(() => {
            if (toastElement.parentNode === this.container) {
                this.container.removeChild(toastElement);
            }
        }, 300);
    },
    
    // 显示成功提示
    success: function(message, duration = 3000) {
        return this.show(message, 'success', duration);
    },
    
    // 显示错误提示
    error: function(message, duration = 3000) {
        return this.show(message, 'error', duration);
    },
    
    // 显示警告提示
    warning: function(message, duration = 3000) {
        return this.show(message, 'warning', duration);
    },
    
    // 显示信息提示
    info: function(message, duration = 3000) {
        return this.show(message, 'info', duration);
    }
};

// 添加到全局作用域
window.toast = toast;
