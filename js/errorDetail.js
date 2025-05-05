// errorDetail.js - 失败任务详情与重试管理
const ErrorDetail = {
    // 当前任务ID
    videoId: null,
    
    // 任务数据
    taskData: null,
    
    // 初始化错误详情页面
    init: function(videoId) {
        if (!videoId) {
            toast.error('缺少视频ID，无法加载详情');
            app.loadPage('list');
            return;
        }
        
        this.videoId = videoId;
        
        // 绑定返回按钮事件
        const backBtn = document.getElementById('back-to-list-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                app.loadPage('list');
            });
        }
        
        // 绑定重试按钮事件
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.retryGeneration();
            });
        }
        
        // 加载任务详情
        this.loadTaskDetails();
    },
    
    // 加载任务详情数据
    loadTaskDetails: async function() {
        try {
            // 从Supabase获取任务数据
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
                .eq('id', this.videoId)
                .single();
            
            if (error) throw error;
            
            if (!data) {
                toast.error('未找到任务数据');
                return;
            }
            
            // 保存任务数据
            this.taskData = data;
            
            // 渲染页面内容
            this.renderErrorDetails();
            
        } catch (error) {
            console.error('获取任务详情失败:', error);
            toast.error('加载任务详情失败');
        }
    },
    
    // 渲染错误详情页面
    renderErrorDetails: function() {
        // 隐藏加载状态
        const loadingElement = document.querySelector('.error-loading');
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
        
        // 显示错误信息
        const errorMessage = document.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.style.display = 'block';
            
            // 提取错误原因
            let errorReason = '未知错误';
            if (this.taskData.result && Array.isArray(this.taskData.result)) {
                const errorResult = this.taskData.result.find(item => item.type === 'text');
                if (errorResult && errorResult.content) {
                    errorReason = errorResult.content;
                }
            }
            
            // 更新错误原因
            const errorReasonElement = document.getElementById('error-reason');
            if (errorReasonElement) {
                errorReasonElement.textContent = errorReason;
            }
        }
        
        // 渲染视频配置
        this.renderVideoConfig();
        
        // 渲染分镜列表
        this.renderFrames();
        
        // 显示重试区域
        const retrySection = document.querySelector('.retry-section');
        if (retrySection) {
            retrySection.style.display = 'flex';
        }
    },
    
    // 渲染视频配置
    renderVideoConfig: function() {
        const configSection = document.querySelector('.video-config-section');
        if (!configSection) return;
        
        // 显示配置区域
        configSection.style.display = 'block';
        
        // 从任务数据中获取配置
        const config = this.taskData.config || {
            title: '',
            backgroundColor: '#000000',
            aspectRatio: '16:9',
            dimension: '2D'
        };
        
        // 更新表单字段
        const titleInput = document.getElementById('video-title');
        const bgColorInput = document.getElementById('video-bg-color');
        
        if (titleInput) {
            titleInput.value = config.title || '';
        }
        
        if (bgColorInput) {
            bgColorInput.value = config.backgroundColor || '#000000';
        }
        
        const aspectRatioSelect = document.getElementById('video-aspect-ratio');
        if (aspectRatioSelect) {
            for (let i = 0; i < aspectRatioSelect.options.length; i++) {
                if (aspectRatioSelect.options[i].value === config.aspectRatio) {
                    aspectRatioSelect.selectedIndex = i;
                    break;
                }
            }
        }
        
        const dimensionSelect = document.getElementById('video-dimension');
        if (dimensionSelect) {
            for (let i = 0; i < dimensionSelect.options.length; i++) {
                if (dimensionSelect.options[i].value === config.dimension) {
                    dimensionSelect.selectedIndex = i;
                    break;
                }
            }
        }
    },
    
    // 渲染分镜列表
    renderFrames: function() {
        const framesSection = document.querySelector('.frames-section');
        const framesContainer = document.getElementById('frames-container');
        if (!framesSection || !framesContainer) return;
        
        const scenes = this.taskData.scenes || [];
        
        // 如果没有分镜数据
        if (scenes.length === 0) {
            framesContainer.innerHTML = `
                <div class="empty-frames">
                    <p>没有找到分镜数据</p>
                </div>
            `;
            framesSection.style.display = 'block';
            return;
        }
        
        // 显示分镜区域
        framesSection.style.display = 'block';
        
        // 生成分镜HTML
        let html = '';
        scenes.forEach((frame, index) => {
            html += `
                <div class="frame-item" data-frame-id="${frame.id}">
                    <div class="frame-number">${index + 1}</div>
                    <div class="frame-content">
                        <div class="frame-section">
                            <div class="frame-section-title">配音文字</div>
                            <textarea class="frame-voice-text">${frame.voiceText || ''}</textarea>
                            <div class="frame-counter voice-counter">0/1024</div>
                            
                            <div class="frame-section-title" style="margin-top: 10px;">配音角色</div>
                            <select class="frame-voice-role">
                                <option value="zh-CN-Yunfan:DragonHDLatestNeural" ${frame.voiceRole === 'zh-CN-Yunfan:DragonHDLatestNeural' ? 'selected' : ''}>旁白</option>
                                <option value="male1" ${frame.voiceRole === 'male1' ? 'selected' : ''}>男声1</option>
                                <option value="female1" ${frame.voiceRole === 'female1' ? 'selected' : ''}>女声1</option>
                            </select>
                        </div>
                        <div class="frame-section">
                            <div class="frame-section-title">画面描述</div>
                            <textarea class="frame-image-desc">${frame.imageDesc || ''}</textarea>
                            <div class="frame-counter image-counter">0/500</div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        framesContainer.innerHTML = html;
        
        // 更新字数计数器
        this.updateAllCounters();
        
        // 绑定文本区域事件
        this.bindTextareaEvents();
    },
    
    // 更新所有文本区域的字数计数
    updateAllCounters: function() {
        const voiceTextareas = document.querySelectorAll('.frame-voice-text');
        const imageTextareas = document.querySelectorAll('.frame-image-desc');
        
        voiceTextareas.forEach(textarea => {
            const counter = textarea.nextElementSibling;
            if (counter && counter.classList.contains('voice-counter')) {
                this.updateCounter(textarea, counter, 1024);
            }
        });
        
        imageTextareas.forEach(textarea => {
            const counter = textarea.nextElementSibling;
            if (counter && counter.classList.contains('image-counter')) {
                this.updateCounter(textarea, counter, 500);
            }
        });
    },
    
    // 更新单个字数计数器
    updateCounter: function(textarea, counter, limit) {
        const length = textarea.value.length;
        counter.textContent = `${length}/${limit}`;
        
        if (length > limit) {
            counter.classList.add('over-limit');
        } else {
            counter.classList.remove('over-limit');
        }
    },
    
    // 绑定文本区域事件
    bindTextareaEvents: function() {
        const voiceTextareas = document.querySelectorAll('.frame-voice-text');
        const imageTextareas = document.querySelectorAll('.frame-image-desc');
        
        voiceTextareas.forEach(textarea => {
            textarea.addEventListener('input', () => {
                const counter = textarea.nextElementSibling;
                if (counter && counter.classList.contains('voice-counter')) {
                    this.updateCounter(textarea, counter, 1024);
                }
            });
        });
        
        imageTextareas.forEach(textarea => {
            textarea.addEventListener('input', () => {
                const counter = textarea.nextElementSibling;
                if (counter && counter.classList.contains('image-counter')) {
                    this.updateCounter(textarea, counter, 500);
                }
            });
        });
    },
    
    // 收集表单数据
    collectFormData: function() {
        // 收集视频配置
        const titleInput = document.getElementById('video-title');
        const bgColorInput = document.getElementById('video-bg-color');
        const aspectRatioSelect = document.getElementById('video-aspect-ratio');
        const dimensionSelect = document.getElementById('video-dimension');
        
        const config = {
            title: titleInput ? titleInput.value.trim() : '',
            backgroundColor: bgColorInput ? bgColorInput.value : '#000000',
            aspectRatio: aspectRatioSelect ? aspectRatioSelect.value : '16:9',
            dimension: dimensionSelect ? dimensionSelect.value : '2D'
        };
        
        // 收集分镜数据
        const scenes = [];
        const frameItems = document.querySelectorAll('.frame-item');
        
        frameItems.forEach(item => {
            const frameId = item.dataset.frameId;
            const voiceTextElem = item.querySelector('.frame-voice-text');
            const imageDescElem = item.querySelector('.frame-image-desc');
            const voiceRoleElem = item.querySelector('.frame-voice-role');
            
            scenes.push({
                id: frameId,
                voiceText: voiceTextElem ? voiceTextElem.value.trim() : '',
                imageDesc: imageDescElem ? imageDescElem.value.trim() : '',
                voiceRole: voiceRoleElem ? voiceRoleElem.value : 'zh-CN-Yunfan:DragonHDLatestNeural'
            });
        });
        
        return {
            config,
            scenes
        };
    },
    
    // 验证表单数据
    validateFormData: function(formData) {
        // 检查标题
        if (!formData.config.title) {
            toast.warning('请输入视频标题');
            return false;
        }
        
        // 检查分镜
        if (formData.scenes.length === 0) {
            toast.warning('请至少添加一个分镜');
            return false;
        }
        
        // 检查每个分镜
        for (let i = 0; i < formData.scenes.length; i++) {
            const scene = formData.scenes[i];
            
            // 检查是否至少有配音文字或画面描述
            if (!scene.voiceText && !scene.imageDesc) {
                toast.warning(`第 ${i+1} 个分镜缺少配音文字和画面描述，至少需要填写一项`);
                return false;
            }
            
            // 检查字数限制
            if (scene.voiceText.length > 1024) {
                toast.warning(`第 ${i+1} 个分镜的配音文字超过1024字限制`);
                return false;
            }
            
            if (scene.imageDesc.length > 500) {
                toast.warning(`第 ${i+1} 个分镜的画面描述超过500字限制`);
                return false;
            }
        }
        
        return true;
    },
    
    // 重新生成视频
    retryGeneration: async function() {
        // 收集表单数据
        const formData = this.collectFormData();
        
        // 验证表单数据
        if (!this.validateFormData(formData)) {
            return;
        }
        
        // 显示加载状态
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.disabled = true;
            retryBtn.innerHTML = `
                <div class="generating-animation">
                    <div></div><div></div><div></div>
                </div>
                <span>正在提交...</span>
            `;
        }
        
        try {
            // 更新任务数据
            const { data: updateData, error: updateError } = await supabase
                .from('tasks')
                .update({
                    state: 2, // 设置为生成中
                    config: formData.config,
                    scenes: formData.scenes,
                    progress: [],
                    updated_at: new Date().toISOString()
                })
                .eq('id', this.videoId)
                .select();
                
            if (updateError) throw updateError;
            
            // 准备视频生成数据
            const videoData = {
                task_id: this.videoId,
                scenes: formData.scenes,
                config: formData.config
            };
    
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
            toast.success('任务已重新提交，正在跳转到进度页面');
            
            // 跳转到进度页面
            setTimeout(() => {
                app.loadPage('progress', { taskId: this.videoId });
            }, 1000);
            
        } catch (error) {
            console.error('重新生成视频失败:', error);
            toast.error('提交失败，请稍后重试');
            
            // 恢复按钮状态
            if (retryBtn) {
                retryBtn.disabled = false;
                retryBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 8l-4 4h3c0 3.31-2.69 6-6 6-1.01 0-1.97-.25-2.8-.7l-1.46 1.46C8.97 19.54 10.43 20 12 20c4.42 0 8-3.58 8-8h3l-4-4zM6 12c0-3.31 2.69-6 6-6 1.01 0 1.97.25 2.8.7l1.46-1.46C15.03 4.46 13.57 4 12 4c-4.42 0-8 3.58-8 8H1l4 4 4-4H6z"/>
                    </svg>
                    重新生成视频
                `;
            }
        }
    }
};

// 将ErrorDetail对象挂载到全局window对象
window.ErrorDetail = ErrorDetail;