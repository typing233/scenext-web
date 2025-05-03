// 自定义确认对话框
class CustomDialog {
    constructor() {
        this.overlayElement = null;
        this.dialogElement = null;
        this.createDialogElements();
    }
    
    createDialogElements() {
        // 创建对话框容器
        this.overlayElement = document.createElement('div');
        this.overlayElement.className = 'custom-dialog-overlay';
        
        // 创建对话框内容
        this.dialogElement = document.createElement('div');
        this.dialogElement.className = 'custom-dialog';
        
        // 添加到页面
        this.overlayElement.appendChild(this.dialogElement);
        document.body.appendChild(this.overlayElement);
    }
    
    /**
     * 显示确认对话框
     * @param {Object} options 配置选项
     * @param {string} options.title 标题
     * @param {string} options.message 消息内容
     * @param {string} options.confirmText 确认按钮文本
     * @param {string} options.cancelText 取消按钮文本
     * @param {Function} options.onConfirm 确认回调
     * @param {Function} options.onCancel 取消回调
     * @returns {Promise} 返回Promise对象
     */
    confirm(options = {}) {
        return new Promise((resolve) => {
            const title = options.title || '确认';
            const message = options.message || '确定要执行此操作吗？';
            const confirmText = options.confirmText || '确定';
            const cancelText = options.cancelText || '取消';
            
            // 设置对话框内容
            this.dialogElement.innerHTML = `
                <div class="custom-dialog-header">
                    <h3>${title}</h3>
                </div>
                <div class="custom-dialog-body">
                    ${message}
                </div>
                <div class="custom-dialog-footer">
                    <button class="custom-dialog-btn custom-dialog-btn-cancel" id="dialog-cancel-btn">${cancelText}</button>
                    <button class="custom-dialog-btn custom-dialog-btn-confirm" id="dialog-confirm-btn">${confirmText}</button>
                </div>
            `;
            
            // 显示对话框
            this.overlayElement.classList.add('active');
            
            // 绑定事件
            const confirmBtn = document.getElementById('dialog-confirm-btn');
            const cancelBtn = document.getElementById('dialog-cancel-btn');
            
            // 确认按钮点击事件
            confirmBtn.addEventListener('click', () => {
                this.hide();
                if (typeof options.onConfirm === 'function') {
                    options.onConfirm();
                }
                resolve(true);
            });
            
            // 取消按钮点击事件
            cancelBtn.addEventListener('click', () => {
                this.hide();
                if (typeof options.onCancel === 'function') {
                    options.onCancel();
                }
                resolve(false);
            });
            
            // ESC键关闭对话框
            const handleKeyDown = (e) => {
                if (e.key === 'Escape') {
                    this.hide();
                    if (typeof options.onCancel === 'function') {
                        options.onCancel();
                    }
                    resolve(false);
                    document.removeEventListener('keydown', handleKeyDown);
                }
            };
            
            document.addEventListener('keydown', handleKeyDown);
        });
    }
    
    // 隐藏对话框
    hide() {
        this.overlayElement.classList.remove('active');
    }
    
    // 警告对话框
    alert(options = {}) {
        return new Promise((resolve) => {
            const title = options.title || '提示';
            const message = options.message || '';
            const confirmText = options.confirmText || '确定';
            
            // 设置对话框内容
            this.dialogElement.innerHTML = `
                <div class="custom-dialog-header">
                    <h3>${title}</h3>
                </div>
                <div class="custom-dialog-body">
                    ${message}
                </div>
                <div class="custom-dialog-footer">
                    <button class="custom-dialog-btn custom-dialog-btn-confirm" id="dialog-confirm-btn" style="width: 100%">${confirmText}</button>
                </div>
            `;
            
            // 显示对话框
            this.overlayElement.classList.add('active');
            
            // 绑定事件
            const confirmBtn = document.getElementById('dialog-confirm-btn');
            
            // 确认按钮点击事件
            confirmBtn.addEventListener('click', () => {
                this.hide();
                resolve(true);
            });
            
            // ESC键关闭对话框
            const handleKeyDown = (e) => {
                if (e.key === 'Escape') {
                    this.hide();
                    resolve(false);
                    document.removeEventListener('keydown', handleKeyDown);
                }
            };
            
            document.addEventListener('keydown', handleKeyDown);
        });
    }
}

// 创建全局对话框实例
const dialog = new CustomDialog();
