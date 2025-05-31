// 分镜制作功能模块
const StoryboardMaker = {
    // 状态变量
    prompt: '',               // 用户输入的提示内容
    frames: [],               // 存储分镜数据
    isGenerating: false,      // 是否正在生成分镜
    editingFrameId: null,     // 当前正在编辑的分镜ID
    sseSource: null,          // SSE事件源
    progress: 0,              // 生成进度
    lastMaxId: 0,             // 跟踪最后使用的最大ID
    unsavedChanges: false,    // 跟踪是否有未保存的更改
    voiceRoleModalOpen: false, // 跟踪配音角色选择器是否打开
    videoConfigOpen: false,   // 跟踪视频配置面板是否打开
    audioPlayer: null,

    // 视频全局配置
    videoConfig: {
        title: '',            // 视频标题
        backgroundColor: '#000000', // 视频背景色
        aspectRatio: '16:9',  // 视频比例
        dimension: '2D',      // 视频维度 (2D 或 3D)
        quality: 'm' // 实际应该从local存储获取
    },
    
    // 视频比例选项
    aspectRatioOptions: [
        {id: '16:9', name: '16:9 (宽屏)'},
        {id: '4:3', name: '4:3 (标准)'},
        {id: '9:16', name: '9:16 (竖屏)'},
    ],
    
    // 视频维度选项
    dimensionOptions: [
        {id: '2D', name: '2D'},
        {id: '3D', name: '3D'},
    ],
    
    // 默认配音角色选项 - 按类型分组
    voiceRoleCategories: [
        {
            id: 'male',
            name: '男声',
            roles: [
                {id: 'zh-CN-Yunfan:DragonHDLatestNeural', name: '男声1', description: '成熟稳重的男声', preview: 'male1.mp3'}, 
                {id: 'zh-CN-YunyeNeural', name: '男声2', description: '年轻活力的男声', preview: 'male2.mp3'},
                {id: 'zh-CN-YunyiMultilingualNeural', name: '男声3', description: '低沉磁性的男声', preview: 'male3.mp3'},
                {id: 'zh-CN-YunxiNeural', name: '男声4', description: '温和儒雅的男声', preview: 'male4.mp3'}
            ]
        },
        {
            id: 'female',
            name: '女声',
            roles: [
                {id: 'zh-CN-Xiaochen:DragonHDLatestNeural', name: '女声1', description: '清脆甜美的女声', preview: 'female1.mp3'}, 
                {id: 'zh-CN-XiaoxiaoNeural', name: '女声2', description: '成熟知性的女声', preview: 'female2.mp3'},
                {id: 'zh-CN-XiaochenMultilingualNeural', name: '女声3', description: '温柔婉约的女声', preview: 'female3.mp3'},
                {id: 'zh-CN-XiaoyuMultilingualNeural', name: '女声4', description: '活泼明快的女声', preview: 'female4.mp3'}
            ]
        },
        {
            id: 'narrator',
            name: '旁白',
            roles: [
                {id: 'zh-CN-YunyangNeural', name: '标准旁白', description: '专业的旁白音色', preview: 'narrator1.mp3'},
                {id: 'zh-CN-YunjianNeural', name: '放松旁白', description: '深沉、随意、引人入胜的声音，将权威与平易近人融为一体，让对话变得舒适。', preview: 'narrator2.mp3'}
            ]
        },
        {
            id: 'character',
            name: '角色配音',
            roles: [
                {id: 'zh-CN-XiaoshuangNeural', name: '儿童', description: '天真活泼的儿童音色', preview: 'child.mp3'},
                {id: 'zh-CN-YunzeNeural', name: '老年', description: '饱经沧桑的老年音色', preview: 'elder.mp3'}
            ]
        }
    ],
    
    // 获取平铺的角色列表（向后兼容）
    get voiceRoles() {
        let allRoles = [];
        this.voiceRoleCategories.forEach(category => {
            allRoles = allRoles.concat(category.roles);
        });
        return allRoles;
    },
      // 初始化
    init: async function(data) {
        // 设置用户输入的数据
        if (typeof data === 'string') {
            // 向后兼容，处理旧版本的字符串输入
            this.prompt = data;
        } else {
            // 新版本的对象输入
            this.promptData = data;
            // 为后端准备prompt字符串（用于向后兼容）
            let promptText = data.question;
            if (data.answer) {
                promptText += "\n参考答案：" + data.answer;
            }
            this.prompt = promptText;
        }
        
        this.frames = [];
        this.isGenerating = false;
        this.progress = 0;
        this.errorMessage = null;
        
        // 渲染初始界面
        this.renderStoryboardUI();
        
        // 开始生成分镜
        await this.startGeneration();
        
        // 绑定事件监听
        this.bindEvents();
    },
    
    // 渲染分镜制作界面
    renderStoryboardUI: function() {
        const contentContainer = document.querySelector('.content');
        if (!contentContainer) return;
        
        // 构建主界面HTML
        const storyboardHTML = `
            <div class="storyboard-container">
                <div class="storyboard-header">
                    <div class="storyboard-title">
                        <button class="back-btn" id="back-to-create">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
                            </svg>
                        </button>
                        <span>分镜自动生成</span>
                    </div>
                    <div class="storyboard-status">
                        <button class="video-config-btn" id="video-config-btn">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.44.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.04.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.57 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                            </svg>
                            视频配置
                        </button>
                        <div class="video-config-status">未配置</div>
                        <div class="status-badge generating">
                            <div class="generating-animation">
                                <div></div>
                                <div></div>
                                <div></div>
                            </div>
                            <span>正在生成...</span>
                        </div>
                    </div>
                </div>
                
                <div class="progress-bar">
                    <div class="progress-bar-fill" style="width: 0%"></div>
                </div>
                
                <div class="storyboard-frames" id="frames-container">
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z"/>
                        </svg>
                        <div class="empty-state-text">准备生成分镜...</div>
                        <div class="empty-state-subtext">我们将根据您的描述，自动生成精美的分镜内容，请稍候</div>
                    </div>
                </div>
                
                <div class="storyboard-footer">
                    <button class="add-frame-btn" id="add-frame-btn" disabled>
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                        </svg>
                        添加分镜
                    </button>
                    
                    <button class="generate-video-btn" id="generate-video-btn" disabled>
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                        </svg>
                        生成视频
                    </button>
                </div>
                
                <div class="edit-toolbar" id="edit-toolbar">
                    <button class="edit-toolbar-btn" data-action="edit-voice">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/>
                        </svg>
                    </button>
                    <button class="edit-toolbar-btn" data-action="edit-image">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                        </svg>
                    </button>
                    <button class="edit-toolbar-btn" data-action="delete-frame">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        // 插入到内容容器
        contentContainer.innerHTML = storyboardHTML;
    },
      // 开始生成分镜
    startGeneration: async function() {
        if (!this.prompt || this.isGenerating) return;
        
        this.isGenerating = true;
        this.updateGeneratingStatus(true);
        
        const statusBadge = document.querySelector('.status-badge');
        if (statusBadge) {
            statusBadge.innerHTML = `
                <div class="generating-animation"><div></div><div></div><div></div></div>
                <span>正在生成...</span>
            `;
            statusBadge.className = 'status-badge generating';
        }
        
        try {
            const apiEndpoint = 'https://api.scenext.cn/generate-storyboard';
            
            // 判断是否有图片数据
            const hasImages = this.promptData && (
                (this.promptData.questionImages && this.promptData.questionImages.length > 0) ||
                (this.promptData.answerImages && this.promptData.answerImages.length > 0)
            );
            
            if (hasImages) {
                // 如果有图片，使用POST方法发送所有数据
                console.log('使用POST方法发送带图片的请求');
                
                
                // 建立SSE连接
                this.sseSource = new EventSource(`${apiEndpoint}?prompt=${encodeURIComponent(this.prompt)}&hasImages=true&token=${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`);
                // 发送POST请求
                fetch(apiEndpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
                    },
                    body: JSON.stringify({
                        question: this.promptData.question,
                        answer: this.promptData.answer || '',
                        questionImages: this.promptData.questionImages || [],
                        answerImages: this.promptData.answerImages || []
                    })
                }).catch(error => {
                    console.error('发送图片数据失败:', error);
                    this.handleError('发送图片数据失败，请重试');
                });
            } else {
                // 如果没有图片，使用普通的SSE连接
                console.log('使用GET方法发送普通请求');
                this.sseSource = new EventSource(`${apiEndpoint}?prompt=${encodeURIComponent(this.prompt)}&token=${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`);
            }
            
            // 处理SSE事件
            this.sseSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'frame') {
                        // 接收到新分镜
                        this.addFrame(data.frame);
                        this.updateProgress(this.frames.length * 10);
                    } else if (data.type === 'config') {
                        // 接收到视频配置数据
                        console.log('接收到视频配置:', data.config);
                        this.updateVideoConfig(data.config);
                        this.updateVideoConfigStatus();
                    } else if (data.type === 'complete') {
                        // 生成完成
                        this.completeGeneration();
                    } else if (data.type === 'error') {
                        // 处理错误
                        this.errorMessage = data.message;
                        this.completeGeneration();
                    }
                } catch (error) {
                    console.error('解析SSE数据失败:', error);
                }
            };
            
            // 添加错误处理
            this.sseSource.onerror = (error) => {
                console.error('SSE连接错误:', error);
                this.handleError('连接服务器失败，请检查网络或稍后重试');
            };
        } catch (error) {
            console.error('启动生成过程失败:', error);
            this.handleError('启动生成过程失败，请重试');
        }
    },
    
    // 处理错误
    handleError: function(message) {
        toast.error(message || '生成分镜时出错');
        this.errorMessage = message;
        this.completeGeneration();
    },
    
    // 添加一个分镜
    addFrame: function(frameData) {
        // 生成唯一ID（如果没有的话）
        if (!frameData.id) {
            this.lastMaxId++;
            frameData.id = 'frame-' + this.lastMaxId;
        } else {
            // 更新lastMaxId以确保它总是最大的
            const idParts = frameData.id.split('-');
            if (idParts.length > 1) {
                const num = parseInt(idParts[1]);
                if (!isNaN(num) && num > this.lastMaxId) {
                    this.lastMaxId = num;
                }
            }
        }
        
        // 添加到分镜列表
        this.frames.push(frameData);
        
        // 更新UI
        this.renderFrames();
    },
    
    // 完成分镜生成
    completeGeneration: function() {
        this.isGenerating = false;
        
        // 关闭SSE连接
        if (this.sseSource) {
            this.sseSource.close();
            this.sseSource = null;
        }
        
        this.updateGeneratingStatus(false);
        this.updateProgress(100);
        
        // 启用添加分镜和生成视频按钮
        const addFrameBtn = document.getElementById('add-frame-btn');
        const generateVideoBtn = document.getElementById('generate-video-btn');
        
        if (addFrameBtn) addFrameBtn.disabled = false;
        if (generateVideoBtn) generateVideoBtn.disabled = false;
        
        // 显示完成状态
        const statusBadge = document.querySelector('.status-badge');
        if (statusBadge) {
            statusBadge.innerHTML = '<span>生成完成</span>';
            statusBadge.className = 'status-badge complete';
        }
        
        // 如果没有生成任何分镜，显示错误信息
        if (this.frames.length === 0) {
            const framesContainer = document.getElementById('frames-container');
            if (framesContainer) {
                framesContainer.innerHTML = `
                    <div class="empty-state">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                        </svg>
                        <div class="empty-state-text">生成分镜失败</div>
                        <div class="empty-state-subtext">${this.errorMessage || '请检查您的输入内容或稍后重试'}</div>
                    </div>
                `;
            }
        }
    },
    
    // 更新生成状态
    updateGeneratingStatus: function(isGenerating) {
        this.isGenerating = isGenerating;
        const addFrameBtn = document.getElementById('add-frame-btn');
        const generateVideoBtn = document.getElementById('generate-video-btn');
        
        if (addFrameBtn) addFrameBtn.disabled = isGenerating;
        if (generateVideoBtn) generateVideoBtn.disabled = isGenerating;
    },
    
    // 更新进度条
    updateProgress: function(percent) {
        this.progress = Math.min(percent, 100);
        const progressBar = document.querySelector('.progress-bar-fill');
        if (progressBar) {
            progressBar.style.width = `${this.progress}%`;
        }
    },
    
    // 渲染所有分镜
    renderFrames: function() {
        const framesContainer = document.getElementById('frames-container');
        if (!framesContainer) return;
        
        // 如果没有分镜，显示空状态
        if (this.frames.length === 0) {
            framesContainer.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z"/>
                    </svg>
                    <div class="empty-state-text">准备生成分镜...</div>
                    <div class="empty-state-subtext">我们将根据您的描述，自动生成精美的分镜内容，请稍候</div>
                </div>
            `;
            return;
        }
        
        // 清空容器准备渲染
        if (framesContainer.querySelector('.empty-state')) {
            framesContainer.innerHTML = '';
        }
        
        // 只渲染新添加的分镜，避免重复渲染
        if (this.frames.length > framesContainer.children.length) {
            for (let i = framesContainer.children.length; i < this.frames.length; i++) {
                const frame = this.frames[i];
                const frameElement = this.createFrameElement(frame, i + 1);
                framesContainer.appendChild(frameElement);
            }
        }
        // 更新积分消耗显示
        this.updateCreditConsumption();
    },
    // 更新积分消耗显示
    updateCreditConsumption: function() {
        const creditCost = this.frames.length * 10; // 每个分镜消耗10积分
        const generateVideoBtn = document.getElementById('generate-video-btn');
        const existingCreditInfo = document.querySelector('.credit-consumption');
        
        if (generateVideoBtn) {
            // 如果已存在积分信息，则更新内容；否则创建新元素
            if (existingCreditInfo) {
                existingCreditInfo.innerHTML = this.getCreditConsumptionHTML(creditCost);
            } else {
                const creditInfo = document.createElement('div');
                creditInfo.className = 'credit-consumption';
                creditInfo.innerHTML = this.getCreditConsumptionHTML(creditCost);
                
                // 插入到生成视频按钮前面
                generateVideoBtn.parentNode.insertBefore(creditInfo, generateVideoBtn);
            }
        }
    },
    // 获取积分消耗HTML
    getCreditConsumptionHTML: function(creditCost) {
        return `
            <div class="credit-info">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.77-.45-2.34-.94-2.34-1.67 0-.84.79-1.43 2.1-1.43 1.38 0 1.9.66 1.94 1.64h1.71c-.05-1.34-.87-2.57-2.49-2.97V5H10.9v1.69c-1.51.32-2.72 1.3-2.72 2.81 0 1.79 1.49 2.69 3.66 3.21 1.95.46 2.34 1.15 2.34 1.87 0 .53-.39 1.39-2.1 1.39-1.6 0-2.23-.72-2.32-1.64H8.04c.1 1.7 1.36 2.66 2.86 2.97V19h2.34v-1.67c1.52-.29 2.72-1.16 2.73-2.77-.01-2.2-1.9-2.96-3.66-3.42z"/>
                </svg>
                生成视频预计消耗 <span class="credit-amount">${creditCost}</span> 积分
            </div>
        `;
    },
    
    // 创建分镜元素
    createFrameElement: function(frame, number) {
        const frameElement = document.createElement('div');
        frameElement.className = 'frame-item';
        frameElement.dataset.frameId = frame.id;
        
        // 构建分镜内容HTML
        frameElement.innerHTML = `
            <div class="frame-number">${number}</div>
            <div class="frame-content">
                <div class="frame-section">
                    <div class="frame-section-title">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/>
                        </svg>
                        配音文字
                    </div>
                    <div class="frame-voice-text" contenteditable="false">${frame.voiceText || '无配音文字'}</div>
                    <div class="frame-section-title" style="margin-top: 10px;">配音角色</div>
                    <div class="frame-voice-role">
                        ${this.generateRolesHtml(frame.voiceRole)}
                    </div>
                </div>
                <div class="frame-section">
                    <div class="frame-section-title">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                        </svg>
                        画面描述
                    </div>
                    <div class="frame-image-desc" contenteditable="false">${frame.imageDesc || '无画面描述'}</div>
                </div>
            </div>
            <div class="frame-actions">
                <button class="frame-btn edit-btn" data-action="edit">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                    </svg>
                    编辑
                </button>
                <button class="frame-btn delete-btn" data-action="delete">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                    </svg>
                    删除
                </button>
            </div>
        `;
        
        // 设置交互动画，延迟出现
        frameElement.style.animationDelay = `${number * 0.1}s`;
        
        return frameElement;
    },
    
    // 生成角色选择HTML (简洁版 - 只用于显示当前选择的角色)
    generateRolesHtml: function(selectedRole) {
        // 获取当前选中的角色信息
        const selectedRoleInfo = this.voiceRoles.find(role => role.id === selectedRole) || { id: selectedRole || 'narrator', name: '请选择角色' };
        
        // 返回简洁的选择器按钮
        return `
            <div class="voice-role-selector" data-role-id="${selectedRoleInfo.id}">
                <span class="selected-role-name">${selectedRoleInfo.name}</span>
                <svg class="role-selector-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7 10l5 5 5-5z"/>
                </svg>
            </div>
        `;
    },
    
    // 显示配音角色选择器
    showVoiceRoleSelector: function(frameId) {
        const frameElement = document.querySelector(`.frame-item[data-frame-id="${frameId}"]`);
        if (!frameElement) return;
        
        // 如果已有模态框，则先移除
        this.removeVoiceRoleModal();
        
        // 标记角色选择器已打开
        this.voiceRoleModalOpen = true;
        
        // 当前选择的角色
        const currentRoleId = this.frames.find(f => f.id === frameId)?.voiceRole || 'narrator';
        
        // 创建模态框容器
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'voice-role-modal-overlay';
        
        const modalContent = document.createElement('div');
        modalContent.className = 'voice-role-modal';
        
        // 模态框头部
        const modalHeader = document.createElement('div');
        modalHeader.className = 'voice-role-modal-header';
        modalHeader.innerHTML = `
            <h3>选择配音角色</h3>
            <button class="voice-role-close-btn">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
            </button>
        `;
        
        // 搜索栏
        const searchBar = document.createElement('div');
        searchBar.className = 'voice-role-search';
        searchBar.innerHTML = `
            <div class="voice-role-search-input-container">
                <svg class="voice-role-search-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
                <input type="text" class="voice-role-search-input" placeholder="搜索配音角色">
            </div>
        `;
        
        // 角色类别导航
        const categoryNav = document.createElement('div');
        categoryNav.className = 'voice-role-categories';
        categoryNav.innerHTML = this.voiceRoleCategories.map((category, index) => {
            const isActive = index === 0 ? 'active' : '';
            return `<div class="voice-role-category ${isActive}" data-category-id="${category.id}">${category.name}</div>`;
        }).join('');
        
        // 角色列表容器
        const rolesContainer = document.createElement('div');
        rolesContainer.className = 'voice-role-list';
        
        // 默认显示第一个类别的角色
        const firstCategory = this.voiceRoleCategories[0];
        rolesContainer.innerHTML = this.generateVoiceRoleList(firstCategory.roles, currentRoleId);
        
        // 组装模态框
        modalContent.appendChild(modalHeader);
        modalContent.appendChild(searchBar);
        modalContent.appendChild(categoryNav);
        modalContent.appendChild(rolesContainer);
        modalOverlay.appendChild(modalContent);
        
        // 将模态框添加到页面
        document.body.appendChild(modalOverlay);
        
        // 添加动画效果
        setTimeout(() => {
            modalOverlay.classList.add('active');
            modalContent.classList.add('active');
        }, 10);
        
        // 绑定事件
        this.bindVoiceRoleModalEvents(modalOverlay, frameId);
    },
    
    // 生成角色列表HTML
    generateVoiceRoleList: function(roles, currentRoleId) {
        return roles.map(role => {
            const isActive = role.id === currentRoleId ? 'active' : '';
            return `
                <div class="voice-role-item ${isActive}" data-role-id="${role.id}">
                    <div class="voice-role-item-main">
                        <div class="voice-role-name">${role.name}</div>
                        <div class="voice-role-description">${role.description || ''}</div>
                    </div>
                    <div class="voice-role-actions">
                        ${role.preview ? `
                            <button class="voice-role-preview-btn" data-preview="${role.preview}">
                                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M8 5v14l11-7z"/>
                                </svg>
                            </button>
                        ` : ''}
                        <div class="voice-role-select-indicator">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                            </svg>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    // 绑定角色选择器模态框事件
    bindVoiceRoleModalEvents: function(modalOverlay, frameId) {
        // 关闭按钮事件
        const closeBtn = modalOverlay.querySelector('.voice-role-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.removeVoiceRoleModal();
            });
        }
        
        // 点击背景关闭模态框
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                this.removeVoiceRoleModal();
            }
        });
        
        // 类别切换事件
        const categories = modalOverlay.querySelectorAll('.voice-role-category');
        const rolesContainer = modalOverlay.querySelector('.voice-role-list');
        
        categories.forEach(category => {
            category.addEventListener('click', () => {
                // 更新激活状态
                categories.forEach(c => c.classList.remove('active'));
                category.classList.add('active');
                
                // 获取当前角色
                const currentRoleId = this.frames.find(f => f.id === frameId)?.voiceRole || 'narrator';
                
                // 获取该类别的角色并更新列表
                const categoryId = category.dataset.categoryId;
                const categoryData = this.voiceRoleCategories.find(c => c.id === categoryId);
                
                if (categoryData && rolesContainer) {
                    rolesContainer.innerHTML = this.generateVoiceRoleList(categoryData.roles, currentRoleId);
                    
                    // 重新绑定角色项事件
                    this.bindRoleItemEvents(modalOverlay, frameId);
                }
            });
        });
        
        // 搜索框事件
        const searchInput = modalOverlay.querySelector('.voice-role-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const searchTerm = e.target.value.trim().toLowerCase();
                
                // 获取当前角色
                const currentRoleId = this.frames.find(f => f.id === frameId)?.voiceRole || 'narrator';
                
                if (searchTerm === '') {
                    // 如果搜索框为空，显示当前选中类别的角色
                    const activeCategory = modalOverlay.querySelector('.voice-role-category.active');
                    if (activeCategory) {
                        const categoryId = activeCategory.dataset.categoryId;
                        const categoryData = this.voiceRoleCategories.find(c => c.id === categoryId);
                        
                        if (categoryData && rolesContainer) {
                            rolesContainer.innerHTML = this.generateVoiceRoleList(categoryData.roles, currentRoleId);
                        }
                    }
                } else {
                    // 否则，搜索所有角色
                    const searchResults = this.voiceRoles.filter(role => 
                        role.name.toLowerCase().includes(searchTerm) || 
                        (role.description && role.description.toLowerCase().includes(searchTerm))
                    );
                    
                    if (rolesContainer) {
                        rolesContainer.innerHTML = searchResults.length > 0 
                            ? this.generateVoiceRoleList(searchResults, currentRoleId)
                            : '<div class="voice-role-empty">没有找到匹配的角色</div>';
                    }
                }
                
                // 重新绑定角色项事件
                this.bindRoleItemEvents(modalOverlay, frameId);
            });
        }
        
        // 绑定角色项事件
        this.bindRoleItemEvents(modalOverlay, frameId);
    },
    
    // 绑定角色项事件
    bindRoleItemEvents: function(modalOverlay, frameId) {
        // 用于跟踪当前正在播放的音频
        if (!this.audioPlayer) {
            this.audioPlayer = new Audio();
        }
        // 角色预览按钮事件
        const previewBtns = modalOverlay.querySelectorAll('.voice-role-preview-btn');
        previewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const previewFile = btn.dataset.preview;
                if (previewFile) {
                    // 停止当前正在播放的音频（如果有）
                    this.audioPlayer.pause();
                    console.log(previewFile);
                    // 设置新的音频源
                    const audioPath = `./audio/${previewFile}`;
                    this.audioPlayer.src = audioPath;
                    
                    // 设置播放结束后的回调
                    this.audioPlayer.onended = () => {
                        btn.classList.remove('playing');
                    };
                    
                    // 添加播放状态样式
                    previewBtns.forEach(b => b.classList.remove('playing'));
                    btn.classList.add('playing');
                    // 开始播放
                    this.audioPlayer.play().then(() => {
                        console.log('播放预览:', previewFile);
                    }).catch(error => {
                        console.error('音频播放失败:', error);
                        toast.error('音频预览加载失败');
                        btn.classList.remove('playing');
                    });
                    
                    toast.info(`正在播放: ${previewFile.replace('.mp3', '')}`);
                }
            });
        });
        
        // 角色选择事件
        const roleItems = modalOverlay.querySelectorAll('.voice-role-item');
        roleItems.forEach(item => {
            item.addEventListener('click', () => {
                // 获取角色ID
                const roleId = item.dataset.roleId;
                
                // 更新角色选择状态
                roleItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                
                // 获取详细信息
                const roleInfo = this.voiceRoles.find(r => r.id === roleId);
                
                // 找到分镜对应的Frame项
                const frameElement = document.querySelector(`.frame-item[data-frame-id="${frameId}"]`);
                if (!frameElement) return;
                
                // 更新角色选择器显示
                const voiceRoleSelector = frameElement.querySelector('.frame-voice-role');
                if (voiceRoleSelector && roleInfo) {
                    voiceRoleSelector.innerHTML = this.generateRolesHtml(roleId);
                }
                
                // 更新数据模型
                const frameIndex = this.frames.findIndex(f => f.id === frameId);
                if (frameIndex !== -1) {
                    this.frames[frameIndex].voiceRole = roleId;
                    this.unsavedChanges = true;
                }
                
                // 关闭模态框
                this.removeVoiceRoleModal();
                
                // 显示提示
                toast.info(`已选择"${roleInfo?.name || roleId}"作为配音角色`);
            });
        });
    },
    
    // 移除角色选择器模态框
    removeVoiceRoleModal: function() {
        const modalOverlay = document.querySelector('.voice-role-modal-overlay');
        if (modalOverlay) {
            // 添加移除动画
            modalOverlay.classList.remove('active');
            const modalContent = modalOverlay.querySelector('.voice-role-modal');
            if (modalContent) {
                modalContent.classList.remove('active');
            }
            
            // 延迟移除DOM元素
            setTimeout(() => {
                modalOverlay.remove();
                this.voiceRoleModalOpen = false;
            }, 300);
        }
    },
    
    // 显示视频配置面板
    showVideoConfig: function() {
        // 如果已有模态框，则先移除
        this.removeVideoConfigModal();
        
        // 标记配置面板已打开
        this.videoConfigOpen = true;
        
        // 创建模态框容器
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'video-config-modal-overlay';
        
        const modalContent = document.createElement('div');
        modalContent.className = 'video-config-modal';
        
        // 模态框头部
        const modalHeader = document.createElement('div');
        modalHeader.className = 'video-config-modal-header';
        modalHeader.innerHTML = `
            <h3>视频配置</h3>
            <button class="video-config-close-btn">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
            </button>
        `;
        
        // 配置内容
        const configContent = document.createElement('div');
        configContent.className = 'video-config-content';
        
        // 视频标题
        const titleField = document.createElement('div');
        titleField.className = 'config-field';
        titleField.innerHTML = `
            <label for="video-title">视频标题</label>
            <input type="text" id="video-title" value="${this.videoConfig.title}" placeholder="输入视频标题">
            <div class="field-description">视频的标题，可用于视频分享和识别</div>
        `;
        
        // 视频背景色
        const bgColorField = document.createElement('div');
        bgColorField.className = 'config-field';
        bgColorField.innerHTML = `
            <label for="video-bg-color">视频背景色</label>
            <input type="color" id="video-bg-color" value="${this.videoConfig.backgroundColor}">
            <div class="field-description">视频的背景颜色，适用于有透明区域的场景</div>
        `;
        
        // 视频比例
        const aspectRatioField = document.createElement('div');
        aspectRatioField.className = 'config-field';
        aspectRatioField.innerHTML = `
            <label for="video-aspect-ratio">视频比例</label>
            <select id="video-aspect-ratio">
                ${this.aspectRatioOptions.map(option => 
                    `<option value="${option.id}" ${this.videoConfig.aspectRatio === option.id ? 'selected' : ''}>${option.name}</option>`
                ).join('')}
            </select>
            <div class="field-description">视频的宽高比例，影响最终视频的显示形态</div>
        `;
        
        // 视频维度
        const dimensionField = document.createElement('div');
        dimensionField.className = 'config-field';
        dimensionField.innerHTML = `
            <label for="video-dimension">视频维度</label>
            <select id="video-dimension">
                ${this.dimensionOptions.map(option => 
                    `<option value="${option.id}" ${this.videoConfig.dimension === option.id ? 'selected' : ''}>${option.name}</option>`
                ).join('')}
            </select>
            <div class="field-description">2D或3D，影响视频的渲染方式和效果</div>
        `;
        
        // 操作按钮
        const configActions = document.createElement('div');
        configActions.className = 'video-config-actions';
        configActions.innerHTML = `
            <button class="config-btn cancel">取消</button>
            <button class="config-btn confirm">确认</button>
        `;
        
        // 组装模态框
        configContent.appendChild(titleField);
        configContent.appendChild(bgColorField);
        configContent.appendChild(aspectRatioField);
        configContent.appendChild(dimensionField);
        
        modalContent.appendChild(modalHeader);
        modalContent.appendChild(configContent);
        modalContent.appendChild(configActions);
        modalOverlay.appendChild(modalContent);
        
        // 将模态框添加到页面
        document.body.appendChild(modalOverlay);
        
        // 添加动画效果
        setTimeout(() => {
            modalOverlay.classList.add('active');
            modalContent.classList.add('active');
        }, 10);
        
        // 绑定事件
        this.bindVideoConfigModalEvents(modalOverlay);
    },
    
    // 绑定视频配置模态框事件
    bindVideoConfigModalEvents: function(modalOverlay) {
        // 关闭按钮事件
        const closeBtn = modalOverlay.querySelector('.video-config-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.removeVideoConfigModal();
            });
        }
        
        // 点击背景关闭模态框
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                this.removeVideoConfigModal();
            }
        });
        
        // 取消按钮事件
        const cancelBtn = modalOverlay.querySelector('.config-btn.cancel');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.removeVideoConfigModal();
            });
        }
        
        // 确认按钮事件
        const confirmBtn = modalOverlay.querySelector('.config-btn.confirm');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                // 获取输入的配置值
                const title = modalOverlay.querySelector('#video-title').value;
                const backgroundColor = modalOverlay.querySelector('#video-bg-color').value;
                const aspectRatio = modalOverlay.querySelector('#video-aspect-ratio').value;
                const dimension = modalOverlay.querySelector('#video-dimension').value;
                
                // 更新配置
                this.updateVideoConfig({
                    title,
                    backgroundColor,
                    aspectRatio,
                    dimension
                });
                
                // 关闭模态框
                this.removeVideoConfigModal();
                
                // 显示提示
                toast.success('视频配置已更新');
                
                // 更新配置状态显示
                this.updateVideoConfigStatus();
            });
        }
    },
    
    // 移除视频配置模态框
    removeVideoConfigModal: function() {
        const modalOverlay = document.querySelector('.video-config-modal-overlay');
        if (modalOverlay) {
            // 添加移除动画
            modalOverlay.classList.remove('active');
            const modalContent = modalOverlay.querySelector('.video-config-modal');
            if (modalContent) {
                modalContent.classList.remove('active');
            }
            
            // 延迟移除DOM元素
            setTimeout(() => {
                modalOverlay.remove();
                this.videoConfigOpen = false;
            }, 300);
        }
    },
    
    // 更新视频配置
    updateVideoConfig: function(newConfig) {
        // 更新配置对象
        if (newConfig.title !== undefined) this.videoConfig.title = newConfig.title;
        if (newConfig.backgroundColor !== undefined) this.videoConfig.backgroundColor = newConfig.backgroundColor;
        if (newConfig.aspectRatio !== undefined) this.videoConfig.aspectRatio = newConfig.aspectRatio;
        if (newConfig.dimension !== undefined) this.videoConfig.dimension = newConfig.dimension;
    },
    
    // 更新视频配置状态显示
    updateVideoConfigStatus: function() {
        const configStatus = document.querySelector('.video-config-status');
        if (!configStatus) return;
        
        // 检查是否已设置配置
        const hasTitle = this.videoConfig.title.trim() !== '';
        
        if (hasTitle) {
            configStatus.innerHTML = `<div class="config-indicator"></div> 已配置`;
        } else {
            configStatus.innerHTML = '未配置';
        }
    },
      // 添加新的空白分镜
    addNewFrame: async function() {
        // 检查积分是否足够
        const creditResult = await this.checkCredit();
        if (!creditResult) {
            return;
        }
        
        // 检查是否有未保存的更改
        this.checkUnsavedChanges();
        
        // 简化ID生成逻辑，直接使用lastMaxId
        this.lastMaxId++;
        
        const newFrame = {
            id: 'frame-' + this.lastMaxId,
            voiceText: '',
            voiceRole: 'narrator',
            imageDesc: ''
        };
        
        this.addFrame(newFrame);
        
        // 自动进入编辑模式
        setTimeout(() => {
            this.editFrame(newFrame.id);
        }, 100);
    },
      // 生成最终视频
    generateVideo: async function() {
        const generateVideoBtn = document.getElementById('generate-video-btn');
        if (generateVideoBtn) {
            generateVideoBtn.disabled = true;
        }
        
        // 检查积分是否足够
        const creditResult = await this.checkCredit();
        if (!creditResult) {
            generateVideoBtn.disabled = false;
            return;
        }
        
        // 检查是否有未保存的更改并自动保存
        this.checkUnsavedChanges();
        
        // 检查是否有分镜
        if (this.frames.length === 0) {
            toast.warning('请先生成或添加分镜');
            generateVideoBtn.disabled = false;
            return;
        }
        
        // 检查分镜数据有效性
        const invalidFrames = [];
        
        for (let i = 0; i < this.frames.length; i++) {
            const frame = this.frames[i];
            const voiceTextLength = (frame.voiceText || '').trim().length;
            const imageDescLength = (frame.imageDesc || '').trim().length;
            
            // 如果配音文字和画面描述都为空
            if (voiceTextLength === 0 && imageDescLength === 0) {
                invalidFrames.push({
                    id: frame.id,
                    index: i + 1,
                    reason: '配音文字和画面描述至少填写一项'
                });
            }
        }
        
        // 如果有无效分镜，不进行提交
        if (invalidFrames.length > 0) {
            const errorMessages = invalidFrames.map(frame => 
                `第${frame.index}个分镜: ${frame.reason}`
            ).join('\n');
            
            toast.warning(`有 ${invalidFrames.length} 个分镜内容不符合要求，请编辑后再生成视频`);
            console.error('分镜问题详情:', errorMessages);
            
            // 自动跳转到第一个有问题的分镜进行编辑
            if (invalidFrames[0]) {
                setTimeout(() => {
                    this.editFrame(invalidFrames[0].id);
                    
                    // 滚动到该分镜位置
                    const frameElement = document.querySelector(`.frame-item[data-frame-id="${invalidFrames[0].id}"]`);
                    if (frameElement) {
                        frameElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }, 500);
            }
            generateVideoBtn.disabled = false;
            return;
        }
        
        // 检查视频标题是否已设置
        if (!this.videoConfig.title.trim()) {
            // 如果没有设置标题，提示用户并打开配置面板
            toast.warning('请先设置视频标题和配置');
            this.showVideoConfig();
            generateVideoBtn.disabled = false;
            return;
        }
        
        
        
        // 准备发送的数据
        const videoData = {
            scenes: this.frames,
            config: this.videoConfig
        };
        
        // 向后端发送请求
        toast.info('正在提交生成视频请求，请稍候...');
        
        try {
            // 上传到supabase，并获取返回的task_id和user_id
            const { data, error } = await supabase
                .from('tasks')
                .insert({
                    title: this.videoConfig.title,
                    state: 2, // 2表示生成中
                    scenes: this.frames,
                    config: this.videoConfig,
                    progress: [] // 初始化空的进度数组
                })
                .select();
            
            if (error) throw error;
            
            // 获取任务ID
            const taskId = data[0].id;
            videoData.task_id = taskId;
            
            // 如果存在旧的轮询任务，先清理掉
            if (window.app && window.app.progressIntervals) {
                // 清理所有现有的轮询任务
                Object.keys(window.app.progressIntervals).forEach(id => {
                    clearInterval(window.app.progressIntervals[id]);
                    delete window.app.progressIntervals[id];
                });
            }
            
            // 发送到生成API
            const response = await fetch('https://api.scenext.cn/gen_video', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
                },
                body: JSON.stringify(videoData)
            });
            
            const result = await response.json();
            console.log('视频生成响应:', result);
            
            // 显示成功提示
            toast.success('视频生成任务已提交，正在跳转到进度页面');
            
            // 跳转到视频进度页面
            setTimeout(() => {
                if (window.app) {
                    // 设置当前任务ID并加载进度页面
                    window.app.currentTaskId = taskId;
                    window.app.loadPage('progress', { taskId: taskId });
                }
            }, 1000);
        } catch (error) {
            console.error('生成视频失败:', error);
            toast.error('视频生成请求失败，请稍后重试');
            generateVideoBtn.disabled = false;
        }
        
    },
    
    // 检查用户积分是否足够
    checkCredit: async function() {
        try {
            // 获取当前用户
            const user = await Auth.getCurrentUser();
            if (!user) {
                toast.error('用户未登录');
                return false;
            }
            
            // 获取用户积分
            const { data, error } = await supabase
                .from('scores')
                .select('balance')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(1);
                
            if (error) throw error;
            
            if (data && data.length > 0) {
                const balance = data[0].balance;
                // 如果积分小于0，显示提示
                if (balance < 0) {
                    toast.warning('您的积分不足，请充值后再试');
                    return false;
                }
                return true;
            } else {
                toast.warning('未找到积分信息，请稍后再试');
                return false;
            }
        } catch (error) {
            console.error('检查积分失败:', error);
            toast.error('检查积分失败，请稍后再试');
            return false;
        }
    },
    
    // 在切换到另一个分镜编辑前检查是否有未保存的更改
    checkUnsavedChanges: function() {
        if (this.editingFrameId) {
            // 无论是否有更改，都保存当前编辑的分镜
            this.saveFrame(this.editingFrameId);
            
            // 如果有未保存的更改，显示提示
            if (this.unsavedChanges) {
                toast.info('已自动保存您的更改');
            }
        }
    },
    
    // 编辑分镜
    editFrame: function(frameId) {
        // 检查是否有未保存的更改
        this.checkUnsavedChanges();
        
        const frameElement = document.querySelector(`.frame-item[data-frame-id="${frameId}"]`);
        if (!frameElement) return;
        
        // 设置当前编辑的分镜ID
        this.editingFrameId = frameId;
        this.unsavedChanges = false;
        
        // 添加编辑模式样式
        frameElement.classList.add('edit-mode');
        const frameContent = frameElement.querySelector('.frame-content');
        frameContent.classList.add('editing');
        
        // 使文本区域可编辑
        const voiceText = frameElement.querySelector('.frame-voice-text');
        const imageDesc = frameElement.querySelector('.frame-image-desc');
        
        voiceText.contentEditable = "true";
        imageDesc.contentEditable = "true";
        
        // 添加字数统计器
        this.addCharacterCounter(voiceText, 1024, 'voice-counter');
        this.addCharacterCounter(imageDesc, 500, 'image-counter');
        
        // 聚焦到第一个编辑区域
        voiceText.focus();
        
        // 修改按钮文本和行为
        const editBtn = frameElement.querySelector('.edit-btn');
        if (editBtn) {
            editBtn.innerHTML = `
                <div>
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    完成
                </div>
            `;
        }
        
        // 显示浮动工具栏
        this.showEditToolbar(frameElement);
        
        // 添加输入监听以检测更改
        const handleInput = (e) => {
            this.unsavedChanges = true;
            
            // 更新字数计数器
            if (e.target === voiceText) {
                this.updateCharacterCounter(voiceText, 1024, 'voice-counter');
            } else if (e.target === imageDesc) {
                this.updateCharacterCounter(imageDesc, 500, 'image-counter');
            }
        };
        
        voiceText.addEventListener('input', handleInput);
        imageDesc.addEventListener('input', handleInput);
    },
    
    // 添加字数统计器
    addCharacterCounter: function(element, maxChars, className) {
        // 如果已存在统计器，先移除
        const existingCounter = element.parentNode.querySelector(`.${className}`);
        if (existingCounter) existingCounter.remove();
        
        // 创建字数统计器
        const counter = document.createElement('div');
        counter.className = className;
        counter.style.fontSize = '0.75rem';
        counter.style.color = 'var(--text-secondary)';
        counter.style.textAlign = 'right';
        counter.style.marginTop = '5px';
        
        // 计算当前字数
        const currentChars = element.textContent.trim().length;
        counter.textContent = `${currentChars}/${maxChars}`;
        
        // 设置颜色
        if (currentChars > maxChars) {
            counter.style.color = '#FF5252';
        }
        
        // 添加到DOM
        element.parentNode.insertBefore(counter, element.nextSibling);
    },
    
    // 更新字数统计器
    updateCharacterCounter: function(element, maxChars, className) {
        const counter = element.parentNode.querySelector(`.${className}`);
        if (!counter) return;
        
        // 计算当前字数
        const currentChars = element.textContent.trim().length;
        counter.textContent = `${currentChars}/${maxChars}`;
        
        // 设置颜色
        if (currentChars > maxChars) {
            counter.style.color = '#FF5252';
        } else {
            counter.style.color = 'var(--text-secondary)';
        }
    },
    
    // 保存分镜编辑
    saveFrame: function(frameId) {
        const frameElement = document.querySelector(`.frame-item[data-frame-id="${frameId}"]`);
        if (!frameElement) return;
        
        // 获取编辑后的内容
        const voiceText = frameElement.querySelector('.frame-voice-text').textContent;
        const imageDesc = frameElement.querySelector('.frame-image-desc').textContent;
        
        // 尝试从新界面获取选择的角色ID
        let selectedRole = frameElement.querySelector('.voice-role-selector')?.dataset.roleId;
        
        // 兼容旧版选择器
        if (!selectedRole) {
            selectedRole = frameElement.querySelector('.role-item.active')?.dataset.roleId;
        }
        
        // 验证内容
        const voiceTextLength = voiceText.trim().length;
        const imageDescLength = imageDesc.trim().length;
        
        // 检查是否至少填写了一项
        if (voiceTextLength === 0 && imageDescLength === 0) {
            toast.warning('配音文字和画面描述至少填写一项');
            return false;
        }
        
        // 检查字数限制
        if (voiceTextLength > 1024) {
            toast.warning('配音文字不能超过1024字');
            frameElement.querySelector('.frame-voice-text').focus();
            return false;
        }
        
        if (imageDescLength > 500) {
            toast.warning('画面描述不能超过500字');
            frameElement.querySelector('.frame-image-desc').focus();
            return false;
        }
        
        // 更新数据
        const frameIndex = this.frames.findIndex(f => f.id === frameId);
        if (frameIndex !== -1) {
            this.frames[frameIndex].voiceText = voiceText;
            this.frames[frameIndex].imageDesc = imageDesc;
            if (selectedRole) {
                this.frames[frameIndex].voiceRole = selectedRole;
            }
        }
        
        // 恢复非编辑状态
        frameElement.classList.remove('edit-mode');
        frameElement.querySelector('.frame-content').classList.remove('editing');
        
        // 移除字数计数器
        const voiceCounter = frameElement.querySelector('.voice-counter');
        const imageCounter = frameElement.querySelector('.image-counter');
        if (voiceCounter) voiceCounter.remove();
        if (imageCounter) imageCounter.remove();
        
        // 使文本区域不可编辑
        frameElement.querySelector('.frame-voice-text').contentEditable = "false";
        frameElement.querySelector('.frame-image-desc').contentEditable = "false";
        
        // 修改按钮文本和行为
        const editBtn = frameElement.querySelector('.edit-btn');
        if (editBtn) {
            editBtn.innerHTML = `
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
                编辑
            `;
        }
        
        // 隐藏浮动工具栏
        this.hideEditToolbar();
        
        // 重置未保存状态
        this.unsavedChanges = false;
        
        // 清除编辑状态
        this.editingFrameId = null;
        
        return true;
    },
    
    // 删除分镜
    deleteFrame: async function(frameId) {
        // 如果正在编辑这个分镜，先保存并清除编辑状态
        if (this.editingFrameId === frameId && this.unsavedChanges) {
            this.saveFrame(frameId);
        }
        
        // 确认删除
        const confirmed = await dialog.confirm({
            title: '删除确认',
            message: '确认删除该分镜？',
            confirmText: '删除',
            cancelText: '取消'
        });
        
        if (!confirmed) return;
        
        // 查找分镜索引
        const frameIndex = this.frames.findIndex(f => f.id === frameId);
        if (frameIndex === -1) return;
        
        // 移除数据
        this.frames.splice(frameIndex, 1);
        
        // 移除DOM元素并带有动画效果
        const frameElement = document.querySelector(`.frame-item[data-frame-id="${frameId}"]`);
        if (frameElement) {
            frameElement.classList.add('swiping-right');
            
            // 动画完成后移除元素
            setTimeout(() => {
                frameElement.remove();
                
                // 重新渲染所有分镜以更新编号
                this.renderFrames();
            }, 300);
            
        }
        // 更新积分消耗显示
        this.updateCreditConsumption();
    },
    
    // 显示编辑工具栏
    showEditToolbar: function(frameElement) {
        const toolbar = document.getElementById('edit-toolbar');
        if (!toolbar) return;
        
        toolbar.classList.add('show');
    },
    
    // 隐藏编辑工具栏
    hideEditToolbar: function() {
        const toolbar = document.getElementById('edit-toolbar');
        if (!toolbar) return;
        
        toolbar.classList.remove('show');
    },
    
    // 绑定事件监听
    bindEvents: function() {
        // 返回按钮点击事件
        const backBtn = document.getElementById('back-to-create');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                // 检查是否有未保存的更改
                if (this.unsavedChanges && this.editingFrameId) {
                    if (confirm('您有未保存的更改，是否保存后再返回？')) {
                        this.saveFrame(this.editingFrameId);
                    }
                }
                
                // 确认是否放弃当前编辑
                if (this.frames.length > 0 && !confirm('确认返回？当前的分镜将不会保存')) {
                    return;
                }
                
                // 返回创建页
                try {
                    if (typeof app !== 'undefined') {
                        // 尝试使用全局app对象返回
                        app.loadPage('create');
                    } else {
                        // 如果找不到app对象，使用history回退
                        window.history.back();
                    }
                } catch (error) {
                    console.log('返回创建页面出错，尝试使用history返回');
                    window.history.back();
                }
            });
        }
        
        // 视频配置按钮点击事件
        const videoConfigBtn = document.getElementById('video-config-btn');
        if (videoConfigBtn) {
            videoConfigBtn.addEventListener('click', () => {
                this.showVideoConfig();
            });
        }
        
        // 添加分镜按钮点击事件
        const addFrameBtn = document.getElementById('add-frame-btn');
        if (addFrameBtn) {
            addFrameBtn.addEventListener('click', () => {
                this.addNewFrame();
            });
        }
        
        // 生成视频按钮点击事件
        const generateVideoBtn = document.getElementById('generate-video-btn');
        if (generateVideoBtn) {
            generateVideoBtn.addEventListener('click', async () => {
                await this.generateVideo();
            });
        }
        
        // 分镜操作按钮的事件委托
        const framesContainer = document.getElementById('frames-container');
        if (framesContainer) {
            framesContainer.addEventListener('click', (e) => {
                // 寻找最接近的按钮元素
                const btn = e.target.closest('.frame-btn');
                if (!btn) return;
                
                const action = btn.dataset.action;
                const frameItem = btn.closest('.frame-item');
                if (!frameItem) return;
                
                const frameId = frameItem.dataset.frameId;
                
                // 根据按钮类型执行相应操作
                switch (action) {
                    case 'edit':
                        // 如果当前是普通状态，进入编辑状态；如果是编辑状态，则保存
                        if (frameItem.classList.contains('edit-mode')) {
                            this.saveFrame(frameId);
                        } else {
                            this.editFrame(frameId);
                        }
                        break;
                    case 'delete':
                        this.deleteFrame(frameId);
                        break;
                }
            });
            
            // 配音角色选择
            framesContainer.addEventListener('click', (e) => {
                // 处理新版角色选择器的点击
                const voiceRoleSelector = e.target.closest('.voice-role-selector');
                if (voiceRoleSelector && !this.voiceRoleModalOpen) {
                    const frameItem = voiceRoleSelector.closest('.frame-item');
                    if (!frameItem || !frameItem.classList.contains('edit-mode')) return;
                    
                    const frameId = frameItem.dataset.frameId;
                    this.showVoiceRoleSelector(frameId);
                    return;
                }
                
                // 向后兼容处理原有平铺角色选择点击
                const roleItem = e.target.closest('.role-item');
                if (!roleItem) return;
                
                const frameItem = roleItem.closest('.frame-item');
                if (!frameItem || !frameItem.classList.contains('edit-mode')) return;
                
                // 取消当前选中
                frameItem.querySelectorAll('.role-item').forEach(item => {
                    item.classList.remove('active');
                });
                
                // 设置新选中
                roleItem.classList.add('active');
            });
        }
        
        // 浮动工具栏按钮事件
        const editToolbar = document.getElementById('edit-toolbar');
        if (editToolbar) {
            editToolbar.addEventListener('click', (e) => {
                const btn = e.target.closest('.edit-toolbar-btn');
                if (!btn) return;
                
                const action = btn.dataset.action;
                if (!this.editingFrameId) return;
                
                const frameElement = document.querySelector(`.frame-item[data-frame-id="${this.editingFrameId}"]`);
                if (!frameElement) return;
                
                switch (action) {
                    case 'edit-voice':
                        // 聚焦到配音文字编辑区域
                        frameElement.querySelector('.frame-voice-text').focus();
                        break;
                    case 'edit-image':
                        // 聚焦到画面描述编辑区域
                        frameElement.querySelector('.frame-image-desc').focus();
                        break;
                    case 'delete-frame':
                        // 先退出编辑模式
                        this.saveFrame(this.editingFrameId);
                        // 然后删除
                        this.deleteFrame(this.editingFrameId);
                        break;
                }
            });
        }
        
        // 创新交互：滑动手势支持
        if (framesContainer) {
            let touchStartX = 0;
            let frameItem = null;
            
            framesContainer.addEventListener('touchstart', (e) => {
                frameItem = e.target.closest('.frame-item');
                if (!frameItem) return;
                
                touchStartX = e.touches[0].clientX;
                frameItem.classList.add('swiping');
            });
            
            framesContainer.addEventListener('touchmove', (e) => {
                if (!frameItem) return;
                
                const touchX = e.touches[0].clientX;
                const diff = touchX - touchStartX;
                
                if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                        frameItem.classList.add('swiping-right');
                    } else {
                        frameItem.classList.add('swiping-left');
                    }
                } else {
                    frameItem.classList.remove('swiping-right', 'swiping-left');
                }
            });
            
            framesContainer.addEventListener('touchend', (e) => {
                if (!frameItem) return;
                
                if (frameItem.classList.contains('swiping-right')) {
                    // 向右滑动删除
                    const frameId = frameItem.dataset.frameId;
                    this.deleteFrame(frameId);
                } else if (frameItem.classList.contains('swiping-left')) {
                    // 向左滑动编辑
                    const frameId = frameItem.dataset.frameId;
                    this.editFrame(frameId);
                }
                
                frameItem.classList.remove('swiping', 'swiping-right', 'swiping-left');
                frameItem = null;
            });
        }
        
        // 页面离开前检查未保存的更改
        window.addEventListener('beforeunload', (e) => {
            if (this.unsavedChanges) {
                const message = '您有未保存的更改，确定要离开吗？';
                e.returnValue = message;
                return message;
            }
        });
    }
};

// 将模块暴露给全局作用域
window.StoryboardMaker = StoryboardMaker;