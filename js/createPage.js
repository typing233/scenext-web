// createPage.js - 创建页面相关逻辑
const CreatePage = {
    // 初始化创建页面
    init: function() {
        const createBtn = document.getElementById('create-video-btn');
        if (createBtn) {
            createBtn.addEventListener('click', this.handleCreateVideo);
        }
    },
    
    // 处理创建视频按钮点击
    handleCreateVideo: function() {
        const inputField = document.querySelector('.input-field');
        const prompt = inputField.value.trim();
        
        if (!prompt) {
            toast.warning('请输入分镜内容');
            return;
        }
        
        // 检查登录状态
        if (!app.isLoggedIn) {
            toast.warning('请先登录后再生成视频');
            app.loadPage('auth');
            return;
        }
        
        // 初始化分镜制作模块
        if (window.StoryboardMaker) {
            StoryboardMaker.init(prompt);
        } else {
            toast.error('分镜模块未加载');
        }
    }
};

// 将CreatePage对象挂载到全局window对象
window.CreatePage = CreatePage;