// scoresManager.js - 积分记录管理
const ScoresManager = {
    // 分页参数
    pagination: {
        currentPage: 1,
        pageSize: 10,
        totalPages: 1,
        totalRecords: 0
    },
    
    // 当前过滤类型: 'all', 'income', 'expense'
    currentFilter: 'all',
    
    // 初始化积分记录页面
    init: async function() {
        // 绑定返回按钮
        const backBtn = document.getElementById('back-to-profile-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                app.loadPage('profile');
            });
        }
        
        // 绑定过滤按钮事件
        this.initFilterButtons();
        
        // 加载积分记录
        await this.loadScoreRecords();
    },
    
    // 初始化过滤按钮
    initFilterButtons: function() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                // 更新激活状态
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // 获取过滤类型
                this.currentFilter = button.dataset.filter;
                
                // 重新加载数据
                this.loadScoreRecords();
            });
        });
    },
    
    // 加载积分记录
    loadScoreRecords: async function(page = 1) {
        try {
            // 获取当前用户
            const user = await Auth.getCurrentUser();
            if (!user) {
                toast.error('获取用户信息失败');
                return;
            }
            
            // 显示加载状态
            const tableBody = document.getElementById('scores-table-body');
            if (tableBody) {
                tableBody.innerHTML = `
                    <tr class="scores-loading">
                        <td colspan="5">
                            <div class="loader"></div>
                            <p>加载中...</p>
                        </td>
                    </tr>
                `;
            }
            
            // 隐藏空状态
            const emptyState = document.querySelector('.scores-empty');
            if (emptyState) {
                emptyState.style.display = 'none';
            }
            
            // 更新当前页码
            this.pagination.currentPage = page;
            
            // 构建查询
            let query = supabase
                .from('scores')
                .select('*', { count: 'exact' })
                .eq('user_id', user.id);
            
            // 应用过滤
            if (this.currentFilter === 'income') {
                query = query.eq('type', 1);
            } else if (this.currentFilter === 'expense') {
                query = query.eq('type', 2);
            }
            
            // 分页和排序
            const { data, error, count } = await query
                .order('created_at', { ascending: false })
                .range(
                    (page - 1) * this.pagination.pageSize, 
                    page * this.pagination.pageSize - 1
                );
            
            if (error) throw error;
            
            // 加载当前积分
            await this.loadCurrentPoints(user.id);
            
            // 更新分页信息
            if (count !== null) {
                this.pagination.totalRecords = count;
                this.pagination.totalPages = Math.ceil(count / this.pagination.pageSize);
            }
            
            // 渲染积分记录
            this.renderScoreRecords(data || []);
            
            // 渲染分页控件
            this.renderPagination();
            
        } catch (error) {
            console.error('加载积分记录失败:', error);
            toast.error('加载积分记录失败');
        }
    },
    
    // 加载当前积分
    loadCurrentPoints: async function(userId) {
        try {
            const currentPoints = document.getElementById('current-points');
            
            // 从Supabase获取积分信息
            const { data, error } = await supabase
                .from('scores')
                .select('balance')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(1);
                
            if (error) throw error;
            
            if (data && data.length > 0) {
                currentPoints.textContent = data[0].balance;
            } else {
                currentPoints.textContent = '0';
            }
        } catch (error) {
            console.error('获取当前积分失败:', error);
            document.getElementById('current-points').textContent = '--';
        }
    },
    
    // 渲染积分记录
    renderScoreRecords: function(records) {
        const tableBody = document.getElementById('scores-table-body');
        if (!tableBody) return;
        
        // 清空表格内容
        tableBody.innerHTML = '';
        
        // 如果没有记录
        if (records.length === 0) {
            const emptyState = document.querySelector('.scores-empty');
            if (emptyState) {
                emptyState.style.display = 'flex';
            }
            
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center; padding:30px; color:var(--text-secondary);">
                        暂无积分记录
                    </td>
                </tr>
            `;
            return;
        }
        
        // 添加记录行
        records.forEach(record => {
            // 格式化时间
            const date = new Date(record.created_at);
            const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            // 确定类型文本和样式
            const isIncome = record.type === 1;
            const typeText = isIncome ? '收入' : '支出';
            const typeClass = isIncome ? 'income' : 'expense';
            
            // 创建表格行
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formattedDate}</td>
                <td><span class="score-type score-type-${typeClass}">${typeText}</span></td>
                <td><span class="score-amount ${typeClass}">${isIncome ? '+' : '-'}${Math.abs(record.score)}</span></td>
                <td><span class="score-balance">${record.balance}</span></td>
                <td>${record.comment || '-'}</td>
            `;
            
            tableBody.appendChild(tr);
        });
    },
    
    // 渲染分页控件
    renderPagination: function() {
        const paginationContainer = document.getElementById('scores-pagination');
        if (!paginationContainer) return;
        
        // 清空分页控件
        paginationContainer.innerHTML = '';
        
        // 如果只有一页，不显示分页控件
        if (this.pagination.totalPages <= 1) {
            return;
        }
        
        // 添加上一页按钮
        const prevBtn = document.createElement('button');
        prevBtn.className = 'page-btn prev';
        prevBtn.innerHTML = '&lt;';
        prevBtn.disabled = this.pagination.currentPage === 1;
        if (!prevBtn.disabled) {
            prevBtn.addEventListener('click', () => {
                this.loadScoreRecords(this.pagination.currentPage - 1);
            });
        }
        paginationContainer.appendChild(prevBtn);
        
        // 确定显示的页码范围
        let startPage = Math.max(1, this.pagination.currentPage - 2);
        let endPage = Math.min(this.pagination.totalPages, startPage + 4);
        
        // 调整起始页码，确保显示5个页码
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }
        
        // 添加页码按钮
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-btn ${i === this.pagination.currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            
            if (i === this.pagination.currentPage) {
                pageBtn.disabled = true;
            } else {
                pageBtn.addEventListener('click', () => {
                    this.loadScoreRecords(i);
                });
            }
            
            paginationContainer.appendChild(pageBtn);
        }
        
        // 添加下一页按钮
        const nextBtn = document.createElement('button');
        nextBtn.className = 'page-btn next';
        nextBtn.innerHTML = '&gt;';
        nextBtn.disabled = this.pagination.currentPage === this.pagination.totalPages;
        if (!nextBtn.disabled) {
            nextBtn.addEventListener('click', () => {
                this.loadScoreRecords(this.pagination.currentPage + 1);
            });
        }
        paginationContainer.appendChild(nextBtn);
    }
};

// 将ScoresManager对象挂载到全局window对象
window.ScoresManager = ScoresManager;