document.addEventListener('DOMContentLoaded', () => {
    // 导航项点击处理
    const navItems = document.querySelectorAll('.nav-item');
    const sideNav = document.querySelector('.side-nav');
    const navToggle = document.querySelector('.nav-toggle');
    const navBackdrop = document.querySelector('.nav-backdrop');
    
    // 移动端菜单切换
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            // 切换汉堡菜单状态
            navToggle.classList.toggle('active');
            
            // 切换侧边导航显示
            sideNav.classList.toggle('active');
            
            // 切换背景遮罩
            navBackdrop.classList.toggle('active');
            
            // 阻止滚动
            if (sideNav.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
    }
    
    // 点击遮罩关闭导航
    if (navBackdrop) {
        navBackdrop.addEventListener('click', () => {
            navToggle.classList.remove('active');
            sideNav.classList.remove('active');
            navBackdrop.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    // 导航项点击事件
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const pageName = this.getAttribute('data-page');
            
            // 切换页面
            if (typeof app !== 'undefined') {
                app.loadPage(pageName);
            }
            
            // 在移动端关闭侧边导航
            const isMobile = window.innerWidth <= 576;
            if (isMobile && navToggle && sideNav && navBackdrop) {
                navToggle.classList.remove('active');
                sideNav.classList.remove('active');
                navBackdrop.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
        
        // 增强移动端触摸反馈
        item.addEventListener('touchstart', function() {
            this.classList.add('touch-active');
        });
        
        item.addEventListener('touchend', function() {
            this.classList.remove('touch-active');
        });
    });
    
    // 处理窗口大小变化
    window.addEventListener('resize', () => {
        // 如果从移动视图切换到桌面视图，移除移动端特有的类
        if (window.innerWidth > 576 && sideNav && navBackdrop) {
            navToggle.classList.remove('active');
            sideNav.classList.remove('active');
            navBackdrop.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // 为表格添加横向滑动响应
    const tableContainers = document.querySelectorAll('.records-table-container, .scores-table-container');
    tableContainers.forEach(container => {
        if (container) {
            // 添加引导提示，提醒用户可以横向滑动
            const scrollHint = document.createElement('div');
            scrollHint.className = 'scroll-hint';
            scrollHint.innerHTML = '← 左右滑动查看更多 →';
            scrollHint.style.textAlign = 'center';
            scrollHint.style.fontSize = '0.8rem';
            scrollHint.style.color = 'var(--text-secondary)';
            scrollHint.style.padding = '5px 0';
            scrollHint.style.marginTop = '5px';
            scrollHint.style.opacity = '0.8';
            
            // 只在移动端显示提示
            if (window.innerWidth <= 768) {
                container.parentNode.insertBefore(scrollHint, container.nextSibling);
                
                // 5秒后淡出提示
                setTimeout(() => {
                    scrollHint.style.transition = 'opacity 0.5s ease';
                    scrollHint.style.opacity = '0';
                }, 5000);
            }
        }
    });
});
