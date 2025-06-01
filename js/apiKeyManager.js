const ApiKeyManager = {
    // 当前编辑的API KEY ID
    currentEditingId: null,
    
    // 初始化API KEY管理
    init: function() {      
        this.bindEvents();
    },
    
    // 绑定事件
    bindEvents: function() {
        // API KEY管理按钮
        const apiKeyBtn = document.getElementById('api-key-btn');
        if (apiKeyBtn) {
            apiKeyBtn.addEventListener('click', () => {
                this.showApiKeyModal();
            });
        }
    },
    
    // 创建API KEY管理模态框
    createApiKeyModal: function() {
        // 先移除可能已存在的模态框
        this.removeApiKeyModal();
        
        // 创建模态框元素
        const modalElement = document.createElement('div');
        modalElement.className = 'api-key-modal';
        modalElement.id = 'api-key-modal';
        
        // 设置模态框HTML
        modalElement.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>API KEY管理</h3>
                    <button class="modal-close-btn">×</button>
                </div>
                <div class="modal-body">
                    <div class="api-key-list" id="api-key-list">
                        <!-- API KEY列表将在这里动态生成 -->
                    </div>
                    <button class="create-api-key-btn" id="create-api-key-btn">创建新的API KEY</button>
                </div>
            </div>
        `;
        
        // 将模态框添加到body
        document.body.appendChild(modalElement);
        
        // 绑定事件
        this.initApiKeyModalEvents(modalElement);
        
        return modalElement;
    },
    
    // 创建/编辑API KEY模态框
    createApiKeyFormModal: function(apiKey = null) {
        // 先移除可能已存在的模态框
        this.removeApiKeyFormModal();
        
        const isEdit = apiKey !== null;
        const title = isEdit ? '编辑API KEY' : '创建API KEY';
        const confirmText = isEdit ? '更新' : '创建';
        
        // 创建模态框元素
        const modalElement = document.createElement('div');
        modalElement.className = 'create-api-key-modal';
        modalElement.id = 'create-api-key-modal';
        
        // 设置模态框HTML
        modalElement.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="api-key-modal-title">${title}</h3>
                    <button class="modal-close-btn">×</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>KEY名称</label>
                        <input type="text" class="form-input" id="api-key-name" placeholder="请输入API KEY名称" required value="${apiKey ? apiKey.key_name : ''}">
                    </div>
                    <div class="form-group">
                        <label>过期时间（默认永久）</label>
                        <input type="datetime-local" class="form-input" id="api-key-expires" value="${apiKey && apiKey.expires_at ? new Date(apiKey.expires_at).toISOString().slice(0, 16) : ''}">
                    </div>
                    <div id="api-key-display" class="api-key-display" style="display: none;">
                        <label>生成的API KEY</label>
                        <div class="api-key-value">
                            <input type="text" readonly class="form-input" id="generated-api-key">
                            <button class="copy-btn" id="copy-api-key">复制</button>
                        </div>
                        <p class="api-key-warning">请妥善保存此API KEY，关闭后将无法再次查看完整密钥</p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="cancel-btn">取消</button>
                    <button class="confirm-btn" id="create-api-key-confirm">${confirmText}</button>
                </div>
            </div>
        `;
        
        // 将模态框添加到body
        document.body.appendChild(modalElement);
        
        // 绑定事件
        this.initApiKeyFormModalEvents(modalElement);
        
        return modalElement;
    },
    
    // 初始化API KEY管理模态框事件
    initApiKeyModalEvents: function(modal) {
        if (!modal) return;
        
        const closeBtn = modal.querySelector('.modal-close-btn');
        const overlay = modal.querySelector('.modal-overlay');
        const createBtn = modal.querySelector('#create-api-key-btn');
        
        // 关闭按钮
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hideApiKeyModal();
            });
        }
        
        // 覆盖层点击
        if (overlay) {
            overlay.addEventListener('click', () => {
                this.hideApiKeyModal();
            });
        }
        
        // 创建API KEY按钮
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                this.showCreateApiKeyModal();
            });
        }
    },
    
    // 初始化API KEY表单模态框事件
    initApiKeyFormModalEvents: function(modal) {
        if (!modal) return;
        
        const closeBtn = modal.querySelector('.modal-close-btn');
        const overlay = modal.querySelector('.modal-overlay');
        const cancelBtn = modal.querySelector('.cancel-btn');
        const confirmBtn = modal.querySelector('#create-api-key-confirm');
        const copyBtn = modal.querySelector('#copy-api-key');
        
        // 关闭按钮
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hideCreateApiKeyModal();
            });
        }
        
        // 覆盖层点击
        if (overlay) {
            overlay.addEventListener('click', () => {
                this.hideCreateApiKeyModal();
            });
        }
        
        // 取消按钮
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hideCreateApiKeyModal();
            });
        }
        
        // 确认按钮
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                this.handleCreateOrUpdateApiKey();
            });
        }
        
        // 复制按钮
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                this.copyApiKey();
            });
        }
    },
    
    // 显示API KEY管理模态框
    showApiKeyModal: async function() {
        const modal = this.createApiKeyModal();
        
        // 添加动画效果
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modal.classList.add('active');
            });
        });
        
        // 加载API KEY列表
        await this.loadApiKeys();
    },
    
    // 隐藏API KEY管理模态框
    hideApiKeyModal: function() {
        const modal = document.getElementById('api-key-modal');
        if (modal) {
            modal.classList.remove('active');
            
            // 延迟移除DOM元素
            setTimeout(() => {
                this.removeApiKeyModal();
            }, 300);
        }
    },
    
    // 移除API KEY管理模态框
    removeApiKeyModal: function() {
        const modal = document.getElementById('api-key-modal');
        if (modal && modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    },
    
    // 显示创建API KEY模态框
    showCreateApiKeyModal: function(apiKey = null) {
        const modal = this.createApiKeyFormModal(apiKey);
        
        // 设置编辑模式
        if (apiKey) {
            this.currentEditingId = apiKey.id;
        } else {
            this.currentEditingId = null;
        }
        
        // 添加动画效果
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modal.classList.add('active');
            });
        });
    },
    
    // 隐藏创建API KEY模态框
    hideCreateApiKeyModal: function() {
        const modal = document.getElementById('create-api-key-modal');
        if (modal) {
            modal.classList.remove('active');
            
            // 延迟移除DOM元素
            setTimeout(() => {
                this.removeApiKeyFormModal();
            }, 300);
        }
    },
    
    // 移除API KEY表单模态框
    removeApiKeyFormModal: function() {
        const modal = document.getElementById('create-api-key-modal');
        if (modal && modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
        
        // 重置编辑状态
        this.currentEditingId = null;
    },
    
    // 加载API KEY列表
    loadApiKeys: async function() {
        const container = document.getElementById('api-key-list');
        
        try {
            // 显示加载状态
            container.innerHTML = '<div class="loading-state">正在加载API KEY...</div>';
            
            const user = await supabase.auth.getUser();
            if (!user.data.user) {
                throw new Error('用户未登录');
            }
            
            const { data: apiKeys, error } = await supabase
                .from('api_keys')
                .select('*')
                .eq('user_id', user.data.user.id)
                .order('created_at', { ascending: false });
            
            if (error) {
                throw error;
            }
            
            this.renderApiKeys(apiKeys || []);
        } catch (error) {
            console.error('加载API KEY失败:', error);
            container.innerHTML = `
                <div class="error-state">
                    <div class="error-icon">⚠️</div>
                    <div class="error-text">加载API KEY失败</div>
                    <div class="error-subtext">${error.message}</div>
                    <button class="retry-btn" onclick="ApiKeyManager.loadApiKeys()">重试</button>
                </div>
            `;
            toast.error('加载API KEY失败: ' + error.message);
        }
    },
    
    // 渲染API KEY列表
    renderApiKeys: function(apiKeys) {
        const container = document.getElementById('api-key-list');
        
        if (apiKeys.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔑</div>
                    <div class="empty-state-text">暂无API KEY</div>
                    <div class="empty-state-subtext">创建您的第一个API KEY来开始使用开发者接口</div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = apiKeys.map(apiKey => {
            const now = new Date();
            const isExpired = apiKey.expires_at && new Date(apiKey.expires_at) < now;
            const status = !apiKey.is_active ? 'inactive' : isExpired ? 'expired' : 'active';
            const statusText = !apiKey.is_active ? '已禁用' : isExpired ? '已过期' : '活跃';
            
            // 掩码显示API KEY (显示前8位和后4位)
            const maskedKey = apiKey.api_key.substring(0, 8) + '****' + apiKey.api_key.substring(apiKey.api_key.length - 4);
            
            // 格式化时间显示
            const formatDate = (dateString) => {
                if (!dateString) return '从不';
                const date = new Date(dateString);
                const diffMs = now.getTime() - date.getTime();
                const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                
                if (diffDays === 0) {
                    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
                    if (diffHours === 0) {
                        const diffMinutes = Math.floor(diffMs / (1000 * 60));
                        return diffMinutes < 1 ? '刚刚' : `${diffMinutes}分钟前`;
                    }
                    return `${diffHours}小时前`;
                } else if (diffDays === 1) {
                    return '昨天';
                } else if (diffDays < 7) {
                    return `${diffDays}天前`;
                } else {
                    return date.toLocaleDateString();
                }
            };
            
            // 计算剩余天数（对于即将过期的KEY）
            let expiryWarning = '';
            if (apiKey.expires_at && !isExpired) {
                const expiryDate = new Date(apiKey.expires_at);
                const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                if (daysLeft <= 7) {
                    expiryWarning = `<div class="expiry-warning">⚠️ ${daysLeft}天后过期</div>`;
                }
            }
            
            return `
                <div class="api-key-item ${status}">
                    <div class="api-key-header">
                        <div class="api-key-name">${this.escapeHtml(apiKey.key_name)}</div>
                        <div class="api-key-status">
                            <span class="status-badge status-${status}">${statusText}</span>
                        </div>
                    </div>
                    ${expiryWarning}
                    <div class="api-key-info">
                        <div>🕒 创建: ${formatDate(apiKey.created_at)}</div>
                        ${apiKey.expires_at ? `<div>⏰ 过期: ${new Date(apiKey.expires_at).toLocaleString()}</div>` : '<div>⏰ 永不过期</div>'}
                        <div>📊 使用: ${apiKey.usage_count}次 ${apiKey.last_used_at ? `(最后: ${formatDate(apiKey.last_used_at)})` : '(从未使用)'}</div>
                    </div>
                    <div class="api-key-value">
                        <input type="text" class="api-key-masked" value="${maskedKey}" readonly>
                        
                    </div>
                    <div class="api-key-actions">
                        <button class="action-btn toggle-btn" onclick="ApiKeyManager.toggleApiKey('${apiKey.id}', ${!apiKey.is_active})" title="${apiKey.is_active ? '禁用' : '启用'}API KEY">
                            ${apiKey.is_active ? '🚫 ' : '✅ '}
                        </button>
                        <button class="action-btn delete-btn" onclick="ApiKeyManager.deleteApiKey('${apiKey.id}')" title="删除API KEY">
                            🗑️ 
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    // HTML转义函数
    escapeHtml: function(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    // 创建或更新API KEY
    handleCreateOrUpdateApiKey: async function() {
        const name = document.getElementById('api-key-name').value.trim();
        const expires = document.getElementById('api-key-expires').value;
        const confirmBtn = document.getElementById('create-api-key-confirm');
        
        // 输入验证
        if (!name) {
            toast.warning('请输入API KEY名称');
            return;
        }
        
        if (name.length < 2 || name.length > 50) {
            toast.warning('API KEY名称长度应在2-50字符之间');
            return;
        }
        
        // 检查过期时间
        if (expires) {
            const expiryDate = new Date(expires);
            const now = new Date();
            if (expiryDate <= now) {
                toast.warning('过期时间必须晚于当前时间');
                return;
            }
        }
        
        // 禁用按钮，防止重复提交
        confirmBtn.disabled = true;
        confirmBtn.textContent = this.currentEditingId ? '更新中...' : '创建中...';
        
        try {
            const user = await supabase.auth.getUser();
            if (!user.data.user) {
                throw new Error('用户未登录');
            }
            
            if (this.currentEditingId) {
                // 更新现有API KEY
                await this.updateApiKey(this.currentEditingId, name, expires);
            } else {
                // 创建新API KEY
                await this.createApiKey(user.data.user.id, name, expires);
            }
        } catch (error) {
            console.error('操作API KEY失败:', error);
            toast.error('操作失败: ' + error.message);
        } finally {
            // 恢复按钮状态
            confirmBtn.disabled = false;
            confirmBtn.textContent = this.currentEditingId ? '更新' : '创建';
        }
    },
    
    // 创建新API KEY
    createApiKey: async function(userId, name, expires) {
        // 检查用户是否已达到API KEY数量限制
        const { data: existingKeys, error: countError } = await supabase
            .from('api_keys')
            .select('id')
            .eq('user_id', userId);
        
        if (countError) {
            throw countError;
        }
        
        // 限制每个用户最多创建10个API KEY
        if (existingKeys && existingKeys.length >= 10) {
            throw new Error('每个用户最多只能创建10个API KEY，请删除一些不需要的KEY后重试');
        }
        
        // 检查名称是否重复
        const { data: duplicateName, error: nameError } = await supabase
            .from('api_keys')
            .select('id')
            .eq('user_id', userId)
            .eq('key_name', name);
        
        if (nameError) {
            throw nameError;
        }
        
        if (duplicateName && duplicateName.length > 0) {
            throw new Error('API KEY名称已存在，请选择其他名称');
        }
        
        // 生成唯一的API KEY
        let apiKey;
        let attempts = 0;
        const maxAttempts = 5;
        
        do {
            apiKey = this.generateApiKey();
            attempts++;
            
            // 检查API KEY是否已存在
            const { data: existingKey, error: keyError } = await supabase
                .from('api_keys')
                .select('id')
                .eq('api_key', apiKey);
            
            if (keyError) {
                throw keyError;
            }
            
            if (!existingKey || existingKey.length === 0) {
                break; // API KEY唯一，可以使用
            }
            
            if (attempts >= maxAttempts) {
                throw new Error('无法生成唯一的API KEY，请重试');
            }
        } while (attempts < maxAttempts);
        
        // 插入新的API KEY
        const { data, error } = await supabase
            .from('api_keys')
            .insert({
                user_id: userId,
                key_name: name,
                api_key: apiKey,
                expires_at: expires || null
            })
            .select()
            .single();
        
        if (error) {
            throw error;
        }
        
        // 显示生成的API KEY
        this.showGeneratedApiKey(apiKey);
        toast.success('API KEY创建成功');
        
        // 刷新列表
        await this.loadApiKeys();
    },
    
    // 更新API KEY
    updateApiKey: async function(id, name, expires) {
        const { error } = await supabase
            .from('api_keys')
            .update({
                key_name: name,
                expires_at: expires || null
            })
            .eq('id', id);
        
        if (error) {
            throw error;
        }
        
        toast.success('API KEY更新成功');
        this.hideCreateApiKeyModal();
        await this.loadApiKeys();
    },
    
    // 显示生成的API KEY
    showGeneratedApiKey: function(apiKey) {
        const displayArea = document.getElementById('api-key-display');
        const input = document.getElementById('generated-api-key');
        const confirmBtn = document.getElementById('create-api-key-confirm');
        
        input.value = apiKey;
        displayArea.style.display = 'block';
        confirmBtn.style.display = 'none';
    },
    
    
    // 切换API KEY状态
    toggleApiKey: async function(id, isActive) {
        try {
            const { error } = await supabase
                .from('api_keys')
                .update({ is_active: isActive })
                .eq('id', id);
            
            if (error) {
                throw error;
            }
            
            toast.success(`API KEY已${isActive ? '启用' : '禁用'}`);
            await this.loadApiKeys();
        } catch (error) {
            console.error('切换API KEY状态失败:', error);
            toast.error('操作失败: ' + error.message);
        }
    },
    
    // 删除API KEY
    deleteApiKey: async function(id) {
        const result = await dialog.confirm({
            title: '删除API KEY',
            message: '确定要删除这个API KEY吗？此操作不可撤销。',
            confirmText: '删除',
            cancelText: '取消'
        });
        
        if (!result) {
            return;
        }
        
        try {
            const { error } = await supabase
                .from('api_keys')
                .delete()
                .eq('id', id);
            
            if (error) {
                throw error;
            }
            
            toast.success('API KEY已删除');
            await this.loadApiKeys();
        } catch (error) {
            console.error('删除API KEY失败:', error);
            toast.error('删除失败: ' + error.message);
        }
    },
    
    // 复制显示的API KEY
    copyApiKey: async function() {
        const input = document.getElementById('generated-api-key');
        const copyBtn = document.getElementById('copy-api-key');
        
        try {
            await navigator.clipboard.writeText(input.value);
            copyBtn.textContent = '已复制';
            copyBtn.classList.add('copied');
            
            setTimeout(() => {
                copyBtn.textContent = '复制';
                copyBtn.classList.remove('copied');
            }, 2000);
        } catch (error) {
            console.error('复制失败:', error);
            toast.error('复制失败');
        }
    },
    
    // 生成API KEY
    generateApiKey: function() {
        // 使用更安全的随机生成方法
        const array = new Uint8Array(36); // 36字节 = 48字符的base64
        crypto.getRandomValues(array);
        
        // 转换为base62编码 (0-9, A-Z, a-z)
        const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        let result = 'sk-';
        
        for (let i = 0; i < array.length; i++) {
            result += chars[array[i] % chars.length];
        }
        
        return result;
    },
    
    // 验证API KEY格式
    validateApiKeyFormat: function(apiKey) {
        // API KEY应该以sk-开头，总长度为51字符
        const pattern = /^sk-[A-Za-z0-9]{48}$/;
        return pattern.test(apiKey);
    }
};

window.ApiKeyManager = ApiKeyManager;

