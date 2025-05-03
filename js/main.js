// main.js - 主入口文件，负责加载其他模块
document.addEventListener('DOMContentLoaded', () => {
    // 确保所有模块都已加载
    if (window.app) {
        // 初始化应用
        app.init().catch(error => {
            console.error('应用初始化失败:', error);
            if (window.toast) {
                toast.error('应用初始化失败，请刷新页面重试');
            }
        });
    } else {
        console.error('核心应用模块未加载');
        alert('应用加载失败，请刷新页面重试');
    }
});

// 导出全局应用状态
window.app = window.app || {
    isLoggedIn: false,
    currentPage: 'create',
    currentVideoId: null,
    currentTaskId: null
};
