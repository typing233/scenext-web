let videoQuality = 'm'; // 默认值
try {
  const savedSettings = localStorage.getItem('userSettings');
  if (savedSettings) {
    const settings = JSON.parse(savedSettings);
    if (settings.videoQuality) {
      videoQuality = settings.videoQuality;
    }
  }
} catch (error) {
  console.error('读取视频清晰度设置失败:', error);
}
// createPage.js - 创建页面相关逻辑
const CreatePage = {
    // 存储上传的图片
    questionImages: [],
    answerImages: [],
    
    // 初始化创建页面
    init: function() {
        const createBtn = document.getElementById('create-video-btn');
        if (createBtn) {
            createBtn.addEventListener('click', this.handleCreateVideo.bind(this));
        }
        
        // 初始化图片上传
        this.initImageUpload('question-image', 'question-image-preview', this.questionImages, 'question-input');
        this.initImageUpload('answer-image', 'answer-image-preview', this.answerImages, 'answer-input');
        
        // 初始化拖放功能
        this.initDragAndDrop();
    },
    
    // 初始化图片上传
    initImageUpload: function(inputId, previewId, imagesArray, textareaId) {
        const imageInput = document.getElementById(inputId);
        const previewContainer = document.getElementById(previewId);
        const textareaContainer = document.getElementById(textareaId)?.closest('.input-container');
        
        if (imageInput && previewContainer) {
            imageInput.addEventListener('change', (event) => {
                const files = event.target.files;
                if (files && files.length > 0) {
                    this.handleImageFiles(files, previewContainer, imagesArray);
                }
                // 清空输入框，允许重复选择相同文件
                imageInput.value = '';
            });
            
            // 添加图片上传提示
            if (textareaContainer) {
                const tipDiv = document.createElement('div');
                tipDiv.className = 'image-upload-tip';
                tipDiv.textContent = '拖放图片到此处上传';
                textareaContainer.appendChild(tipDiv);
            }
        }
    },
    
    // 初始化拖放功能
    initDragAndDrop: function() {
        const questionContainer = document.getElementById('question-input')?.closest('.input-container');
        const answerContainer = document.getElementById('answer-input')?.closest('.input-container');
        
        // 为问题输入区域添加拖放功能
        if (questionContainer) {
            this.addDropZone(questionContainer, this.questionImages, 'question-image-preview');
        }
        
        // 为答案输入区域添加拖放功能
        if (answerContainer) {
            this.addDropZone(answerContainer, this.answerImages, 'answer-image-preview');
        }
    },
    
    // 添加拖放区域
    addDropZone: function(container, imagesArray, previewId) {
        const previewContainer = document.getElementById(previewId);
        
        // 添加拖放事件监听器
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            container.classList.add('drag-over');
        });
        
        container.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            container.classList.remove('drag-over');
        });
        
        container.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            container.classList.remove('drag-over');
            
            const files = e.dataTransfer.files;
            if (files && files.length > 0) {
                this.handleImageFiles(files, previewContainer, imagesArray);
            }
        });
    },
    
    // 处理图片文件
    handleImageFiles: async function(files, previewContainer, imagesArray) {
        const maxFiles = 5 - (this.questionImages.length + this.answerImages.length);
        
        if (files.length > maxFiles) {
            toast.warning(`最多只能上传${maxFiles}张图片`);
            return;
        }
        
        // 并发上传多个文件
        const uploadPromises = [];
        for (let i = 0; i < Math.min(files.length, maxFiles); i++) {
            const file = files[i];
            if (file.type.startsWith('image/')) {
                // 检查文件大小
                if (file.size > 5 * 1024 * 1024) { // 5MB
                    toast.warning(`图片 ${file.name} 太大，请上传小于5MB的图片`);
                    continue;
                }
                
                uploadPromises.push(this.addImagePreview(file, previewContainer, imagesArray));
            } else {
                toast.warning(`文件 ${file.name} 不是有效的图片格式`);
            }
        }
        // 等待所有上传完成
        try {
            await Promise.all(uploadPromises);
            toast.success(`成功上传 ${uploadPromises.length} 张图片`);
        } catch (error) {
            console.error('批量上传失败:', error);
            toast.error('部分图片上传失败');
        }
    },
    
    // 添加图片预览
    addImagePreview: async function(file, previewContainer, imagesArray) {
    try {
        // 显示上传进度
        const uploadingItem = document.createElement('div');
        uploadingItem.className = 'preview-item uploading';
        uploadingItem.innerHTML = `
            <div class="upload-progress">
                <div class="upload-spinner"></div>
                <span>上传中...</span>
            </div>
        `;
        previewContainer.appendChild(uploadingItem);

        // 上传到云存储
        const imageUrl = await this.uploadImageToCloud(file);
        
        // 移除上传中的提示
        previewContainer.removeChild(uploadingItem);
        
        // 创建预览
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        
        const image = document.createElement('img');
        image.src = imageUrl;
        image.alt = file.name;
        image.title = file.name;
        
        const removeButton = document.createElement('div');
        removeButton.className = 'remove-image';
        removeButton.innerHTML = '×';
        removeButton.addEventListener('click', async () => {
            // 从云存储删除图片
            await this.deleteImageFromCloud(imageUrl);
            
            const index = imagesArray.findIndex(img => img.url === imageUrl);
            if (index !== -1) {
                imagesArray.splice(index, 1);
            }
            previewContainer.removeChild(previewItem);
        });
        
        previewItem.appendChild(image);
        previewItem.appendChild(removeButton);
        previewContainer.appendChild(previewItem);
        
        // 保存图片URL而不是base64数据
        imagesArray.push({
            url: imageUrl,
            name: file.name,
            size: file.size
        });
        } catch (error) {
            console.error('图片上传失败:', error);
            toast.error(`图片 ${file.name} 上传失败`);
            
            // 移除上传中的提示
            const uploadingItem = previewContainer.querySelector('.uploading');
            if (uploadingItem) {
                previewContainer.removeChild(uploadingItem);
            }
        }
    },

    // 图片上传到云存储的方法
    uploadImageToCloud: async function(file) {
        try {
            // 生成唯一文件名
            const fileExt = file.name.split('.').pop();
            const fileName = `uploads/${Date.now()}_${Math.random().toString(36).substr(2)}.${fileExt}`;
            
            // 上传到Supabase Storage
             const { data: uploadData, error: uploadError } = await supabase.storage
                .from('scenext-img')
                .upload(fileName, file, {
                    cacheControl: '3600',
                    upsert: false
                });
                
            if (uploadError) throw uploadError;
            
            // 获取公共URL
            const { data, error } = await supabase.storage
                .from('scenext-img')
                .createSignedUrl(fileName,3600);
                
            if (error) throw error;
            return data.signedUrl;
        } catch (error) {
            console.error('图片上传失败:', error);
            throw error;
        }
    },
    // 删除云存储图片的方法
    deleteImageFromCloud: async function(imageUrl) {
        try {
            // 从URL中提取文件路径
            const urlWithoutToken = imageUrl.split('?')[0]; // 去掉?后面的token部分
            const urlParts = urlWithoutToken.split('/');
            const fileName = urlParts[urlParts.length - 1];
            const filePath = `uploads/${fileName}`;
            
       
            // 从Supabase Storage删除
            const { error } = await supabase.storage
                .from('scenext-img')
                .remove([filePath]);
                
            if (error) {
                console.error('删除云存储图片失败:', error);
            }
        } catch (error) {
            console.error('删除云存储图片失败:', error);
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
    
    // 处理创建视频按钮点击
    handleCreateVideo: async function() {
        // 显示加载状态
        const createBtn = document.getElementById('create-video-btn');
        if (createBtn) {
            createBtn.disabled = true;
            createBtn.innerHTML = `
                <div class="generating-animation"><div></div><div></div><div></div></div>
                <span>处理中...</span>
            `;
        }
        const questionInput = document.getElementById('question-input');
        const answerInput = document.getElementById('answer-input');
        
        const question = questionInput.value.trim();
        const answer = answerInput.value.trim();
        
        if (!question && this.questionImages.length === 0) {
            toast.warning('请输入问题或题目');
            createBtn.disabled = false;
            createBtn.innerHTML = '生成视频';
            return;
        }
        
        // 检查登录状态
        if (!app.isLoggedIn) {
            toast.warning('请先登录后再生成视频');
            app.loadPage('auth');
            createBtn.disabled = false;
            createBtn.innerHTML = '生成视频';
            return;
        }
        
        // 检查积分是否足够
        const creditResult = await this.checkCredit();
        if (!creditResult) {
            createBtn.disabled = false;
            createBtn.innerHTML = '生成视频';
            return;
        }
        
        // 准备提交数据
        const requestData = {
            question: question || '',
            answer: answer || '',
            questionImages: this.questionImages.map(img => img.url),
            answerImages: this.answerImages.map(img => img.url),
            quality: videoQuality
        };
        console.log(requestData.questionImages)
        try {
            // 上传到supabase，并获取返回的task_id和user_id
            const { data, error } = await supabase
                .from('tasks')
                .insert({
                    title: question,
                    state: 2, // 2表示生成中
                    progress: [], // 初始化空的进度数组
                })
                .select();
            
            if (error) throw error;
            
            // 获取任务ID
            const taskId = data[0].id;
            requestData.task_id = taskId
            requestData.token = JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''

            // 如果存在旧的轮询任务，先清理掉
            if (window.app && window.app.progressIntervals) {
                // 清理所有现有的轮询任务
                Object.keys(window.app.progressIntervals).forEach(id => {
                    clearInterval(window.app.progressIntervals[id]);
                    delete window.app.progressIntervals[id];
                });
            }
            // 发送到生成API
            const response = await fetch('https://api.scenext.cn/generate-storyboard', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`,
                    "x-fc-invocation-type": "Async",
                    "x-fc-async-task-id": taskId
                },
                body: JSON.stringify(requestData)
            });
            
            // 显示成功提示
            toast.success('视频生成任务已提交，正在跳转到进度页面');
            
            // 跳转到视频进度页面
            setTimeout(() => {
                if (window.app) {
                    // 设置当前任务ID并加载进度页面
                    window.app.currentTaskId = taskId;
                    window.app.loadPage('progress', { taskId: taskId });
                     // 清空输入内容和图片数组
                    this.clearForm();
                    createBtn.disabled = false;
                    createBtn.innerHTML = '生成视频';
                }
            }, 1000);
        } catch (error) {
            console.error('生成视频失败:', error);
            toast.error('视频生成请求失败，请稍后重试');
            createBtn.disabled = false;
            createBtn.innerHTML = '生成视频';
        }
    },
        // 添加清空表单的方法
    clearForm: function() {
        // 清空文本输入
        const questionInput = document.getElementById('question-input');
        const answerInput = document.getElementById('answer-input');
        if (questionInput) questionInput.value = '';
        if (answerInput) answerInput.value = '';
        
        // 清空图片数组
        this.questionImages = [];
        this.answerImages = [];
        
        // 清空预览容器
        const questionPreview = document.getElementById('question-image-preview');
        const answerPreview = document.getElementById('answer-image-preview');
        if (questionPreview) questionPreview.innerHTML = '';
        if (answerPreview) answerPreview.innerHTML = '';
    }
};

// 将CreatePage对象挂载到全局window对象
window.CreatePage = CreatePage;