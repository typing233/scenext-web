// rechargeManager.js - 充值和积分管理模块
const RechargeManager = {
    // 充值选项配置
    rechargeOptions: {
        10: 1000,    // 10元 = 1000积分
        50: 5000,    // 50元 = 5000积分
        100: 10000,  // 100元 = 10000积分
        200: 22000,  // 200元 = 22000积分 (送10%)
        500: 60000   // 500元 = 60000积分 (送20%)
    },
    
    // 自定义充值转换率 (每元对应的积分数)
    conversionRate: 100,
    
    // 分页参数
    pagination: {
        currentPage: 1,
        pageSize: 10,
        totalPages: 1,
        totalRecords: 0
    },
    
    // 当前选择的支付方式
    selectedPaymentMethod: 'wechat',
    
    // 当前选择的充值金额和积分
    selectedAmount: 0,
    selectedScores: 0,
    
    // 轮询订单状态的计时器
    paymentCheckTimer: null,
    countdownTimer: null, // 添加计时器引用
    
    // 用于节流的变量
    throttleTimer: null,
    
    // 初始化充值页面
    init: async function() {
        // 初始化充值金额选项点击事件
        this.initRechargeOptions();
        
        // 初始化支付方式选择
        this.initPaymentMethods();
        
        // 初始化充值按钮
        this.initSubmitButton();
        
        // 加载充值记录 - 使用requestAnimationFrame确保页面渲染完成后再加载数据
        requestAnimationFrame(() => {
            this.loadRechargeRecords();
        });
    },
    
    // 初始化充值金额选项
    initRechargeOptions: function() {
        const options = document.querySelectorAll('.recharge-option');
        const customAmountContainer = document.querySelector('.custom-amount-container');
        const customAmountInput = document.getElementById('custom-amount-input');
        const customScores = document.getElementById('custom-scores');
        
        // 使用事件委托减少事件监听器数量
        const optionsContainer = document.querySelector('.recharge-options');
        if (optionsContainer) {
            optionsContainer.addEventListener('click', (e) => {
                const option = e.target.closest('.recharge-option');
                if (!option) return;
                
                // 移除其他选项的激活状态
                options.forEach(o => o.classList.remove('active'));
                
                // 激活当前选项
                option.classList.add('active');
                
                const amount = option.dataset.amount;
                
                // 如果是自定义金额
                if (amount === 'custom') {
                    customAmountContainer.style.display = 'block';
                    this.selectedAmount = 0;
                    this.selectedScores = 0;
                    customAmountInput.focus();
                } else {
                    customAmountContainer.style.display = 'none';
                    this.selectedAmount = parseInt(amount);
                    this.selectedScores = parseInt(option.dataset.scores);
                }
                
                // 更新摘要
                this.updateSummary();
            });
        }
        
        // 自定义金额输入事件 - 添加节流处理
        if (customAmountInput) {
            customAmountInput.addEventListener('input', this.throttle(() => {
                let amount = parseInt(customAmountInput.value) || 0;
                
                // 限制最小和最大值
                if (amount < 0) amount = 0;
                if (amount > 10000) amount = 10000;
                
                // 更新输入框值
                if (amount != customAmountInput.value) {
                    customAmountInput.value = amount;
                }
                
                // 计算对应积分
                let scores = amount * this.conversionRate;
                
                // 大金额优惠
                if (amount >= 500) {
                    scores = Math.floor(scores * 1.2); // 送20%
                } else if (amount >= 200) {
                    scores = Math.floor(scores * 1.1); // 送10%
                }
                
                // 更新显示
                customScores.textContent = scores.toLocaleString();
                
                // 更新选定的金额和积分
                this.selectedAmount = amount;
                this.selectedScores = scores;
                
                // 更新摘要
                this.updateSummary();
            }, 100)); // 100ms的节流时间
        }
    },
    
    // 节流函数 - 限制函数调用频率
    throttle: function(func, delay) {
        return (...args) => {
            if (this.throttleTimer) return;
            
            this.throttleTimer = setTimeout(() => {
                func.apply(this, args);
                this.throttleTimer = null;
            }, delay);
        };
    },
    
    // 初始化支付方式选择
    initPaymentMethods: function() {
        const methodsContainer = document.querySelector('.payment-methods');
        const methods = document.querySelectorAll('.payment-method');
        
        // 使用事件委托
        if (methodsContainer) {
            methodsContainer.addEventListener('click', (e) => {
                const method = e.target.closest('.payment-method');
                if (!method) return;
                
                // 移除其他方式的激活状态
                methods.forEach(m => m.classList.remove('active'));
                
                // 激活当前方式
                method.classList.add('active');
                
                // 更新选择的支付方式
                this.selectedPaymentMethod = method.dataset.method;
            });
        }
    },
    
    // 初始化充值按钮
    initSubmitButton: function() {
        const submitBtn = document.getElementById('submit-recharge-btn');
        
        if (submitBtn) {
            submitBtn.addEventListener('click', async () => {
                if (this.selectedAmount <= 0) {
                    toast.warning('请选择或输入有效的充值金额');
                    return;
                }
                
                // 创建订单
                await this.createPaymentOrder();
            });
        }
    },
    
    // 创建支付二维码模态框
    createPaymentModal: function() {
        // 先删除可能已存在的模态框
        const existingModal = document.getElementById('payment-qr-modal');
        if (existingModal) {
            existingModal.parentNode.removeChild(existingModal);
        }
        
        // 创建模态框元素
        const modalElement = document.createElement('div');
        modalElement.className = 'payment-qr-modal';
        modalElement.id = 'payment-qr-modal';
        
        // 设置模态框HTML
        modalElement.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>请扫码支付</h3>
                    <button class="modal-close-btn">×</button>
                </div>
                <div class="modal-body">
                    <div class="qr-code-container">
                        <div id="payment-qr-code" class="qr-code"></div>
                        <div class="qr-info">
                            <div class="qr-amount">¥<span id="qr-amount">0</span></div>
                            <div class="qr-order-no">订单号: <span id="qr-order-no">--</span></div>
                            <div class="qr-expiry">有效期: <span id="qr-expiry-time">15:00</span></div>
                        </div>
                    </div>
                    <div class="payment-help">
                        <p>请使用<span id="payment-method-text">微信</span>扫描二维码完成支付</p>
                        <p>支付完成后请勿关闭此窗口，系统会自动验证支付结果</p>
                    </div>
                </div>
                <div class="modal-footer">
                    <div class="payment-status" id="payment-status">等待支付中...</div>
                    <button class="cancel-btn">取消支付</button>
                </div>
            </div>
        `;
        
        // 将模态框添加到body
        document.body.appendChild(modalElement);
        
        // 添加事件监听
        this.initPaymentModalEvents(modalElement);
        
        return modalElement;
    },
    
    // 初始化支付模态框事件
    initPaymentModalEvents: function(modal) {
        if (!modal) return;
        
        const closeBtn = modal.querySelector('.modal-close-btn');
        const cancelBtn = modal.querySelector('.cancel-btn');
        const modalOverlay = modal.querySelector('.modal-overlay');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hidePaymentModal();
            });
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', async () => {
                // 取消订单逻辑
                await this.cancelOrder();
                this.hidePaymentModal();
            });
        }
        
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.hidePaymentModal();
                }
            });
        }
    },
    
    // 更新摘要信息
    updateSummary: function() {
        // 使用requestAnimationFrame优化DOM更新
        requestAnimationFrame(() => {
            const summaryAmount = document.getElementById('summary-amount');
            const summaryScores = document.getElementById('summary-scores');
            const submitBtn = document.getElementById('submit-recharge-btn');
            
            if (summaryAmount) {
                summaryAmount.textContent = this.selectedAmount;
            }
            
            if (summaryScores) {
                summaryScores.textContent = this.selectedScores.toLocaleString();
            }
            
            // 根据选定金额启用或禁用提交按钮
            if (submitBtn) {
                submitBtn.disabled = this.selectedAmount <= 0;
            }
        });
    },
    
    // 加载充值记录
    loadRechargeRecords: async function(page = 1) {
        try {
            // 获取当前用户
            const user = await Auth.getCurrentUser();
            if (!user) {
                toast.error('获取用户信息失败');
                return;
            }
            
            // 更新当前页码
            this.pagination.currentPage = page;
            
            // 显示加载状态
            const tableBody = document.getElementById('records-table-body');
            if (tableBody) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5" style="text-align:center; padding:20px;">
                            <div class="loader" style="width:30px; height:30px;"></div>
                        </td>
                    </tr>
                `;
            }
            
            // 查询充值记录
            const { data, error, count } = await supabase
                .from('pay_orders')
                .select('*', { count: 'exact' })
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .range(
                    (page - 1) * this.pagination.pageSize, 
                    page * this.pagination.pageSize - 1
                );
            
            if (error) throw error;
            
            // 使用requestAnimationFrame优化DOM更新
            requestAnimationFrame(() => {
                // 更新分页信息
                if (count !== null) {
                    this.pagination.totalRecords = count;
                    this.pagination.totalPages = Math.ceil(count / this.pagination.pageSize);
                }
                
                // 渲染充值记录
                this.renderRechargeRecords(data || []);
                
                // 渲染分页控件
                this.renderPagination();
            });
        } catch (error) {
            console.error('加载充值记录失败:', error);
            toast.error('加载充值记录失败');
        }
    },
    
    // 渲染充值记录
    renderRechargeRecords: function(records) {
        const tableBody = document.getElementById('records-table-body');
        if (!tableBody) return;
        
        // 创建文档片段，减少DOM操作次数
        const fragment = document.createDocumentFragment();
        
        // 如果没有记录
        if (records.length === 0) {
            const emptyRow = document.createElement('tr');
            emptyRow.className = 'empty-record';
            emptyRow.innerHTML = '<td colspan="5">暂无充值记录</td>';
            fragment.appendChild(emptyRow);
        } else {
            // 添加记录行
            records.forEach(record => {
                // 格式化时间
                const date = new Date(record.created_at);
                const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
                
                // 格式化金额 (转换为元)
                const amount = (record.total_fee / 100).toFixed(2);
                
                // 获取状态文本和样式类
                const { text: statusText, cls: statusClass } = this.getStatusInfo(record.status);
                
                // 创建表格行
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${record.order_no}</td>
                    <td>${amount}</td>
                    <td>${record.add_scores}</td>
                    <td><span class="status-tag ${statusClass}">${statusText}</span></td>
                    <td>${formattedDate}</td>
                `;
                fragment.appendChild(tr);
            });
        }
        
        // 一次性更新DOM
        tableBody.innerHTML = '';
        tableBody.appendChild(fragment);
    },
    
    // 获取订单状态信息
    getStatusInfo: function(status) {
        switch (status) {
            case -1:
                return { text: '已关闭', cls: 'status-closed' };
            case 0:
                return { text: '待支付', cls: 'status-unpaid' };
            case 1:
                return { text: '已支付', cls: 'status-paid' };
            case 2:
                return { text: '部分退款', cls: 'status-refunded' };
            case 3:
                return { text: '已退款', cls: 'status-refunded' };
            default:
                return { text: '未知', cls: '' };
        }
    },
    
    // 渲染分页控件
    renderPagination: function() {
        const paginationContainer = document.getElementById('records-pagination');
        if (!paginationContainer) return;
        
        // 创建文档片段
        const fragment = document.createDocumentFragment();
        
        // 如果只有一页，不显示分页控件
        if (this.pagination.totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }
        
        // 添加上一页按钮
        const prevBtn = document.createElement('button');
        prevBtn.className = 'page-btn prev';
        prevBtn.innerHTML = '&lt;';
        prevBtn.disabled = this.pagination.currentPage === 1;
        if (!prevBtn.disabled) {
            prevBtn.addEventListener('click', () => {
                this.loadRechargeRecords(this.pagination.currentPage - 1);
            });
        }
        fragment.appendChild(prevBtn);
        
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
            pageBtn.addEventListener('click', () => {
                if (i !== this.pagination.currentPage) {
                    this.loadRechargeRecords(i);
                }
            });
            fragment.appendChild(pageBtn);
        }
        
        // 添加下一页按钮
        const nextBtn = document.createElement('button');
        nextBtn.className = 'page-btn next';
        nextBtn.innerHTML = '&gt;';
        nextBtn.disabled = this.pagination.currentPage === this.pagination.totalPages;
        if (!nextBtn.disabled) {
            nextBtn.addEventListener('click', () => {
                this.loadRechargeRecords(this.pagination.currentPage + 1);
            });
        }
        fragment.appendChild(nextBtn);
        
        // 一次性更新DOM
        paginationContainer.innerHTML = '';
        paginationContainer.appendChild(fragment);
    },
    
    // 创建支付订单
    createPaymentOrder: async function() {
        try {
            // 获取当前用户
            const user = await Auth.getCurrentUser();
            if (!user) {
                toast.error('获取用户信息失败');
                return;
            }
            
            // 显示加载状态
            const submitBtn = document.getElementById('submit-recharge-btn');
            submitBtn.disabled = true;
            submitBtn.textContent = '生成订单中...';
            
            // 生成唯一订单号
            const orderNo = this.generateOrderNo();
            
            // 金额转换为分 (元 * 100)
            const totalFee = this.selectedAmount * 100;
            
            // API调用创建订单（这里为模拟实现）
            // 实际环境中，应当调用服务器API创建订单并获取支付二维码
            
            // 模拟API调用延迟
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // 创建订单记录
            const { data, error } = await supabase
                .from('pay_orders')
                .insert([
                    {
                        order_no: orderNo,
                        user_id: user.id,
                        total_fee: totalFee,
                        add_scores: this.selectedScores,
                        status: 0,  // 未支付
                        payment_method: this.selectedPaymentMethod,
                        type:"recharge" // 默认充值
                    }
                ]);
                
            if (error) throw error;
            
            // 恢复按钮状态
            submitBtn.disabled = false;
            submitBtn.textContent = '确认支付';
            
            // 显示支付二维码模态框
            this.showPaymentModal(orderNo, this.selectedAmount);
            
            // 重新加载充值记录
            await this.loadRechargeRecords();
        } catch (error) {
            console.error('创建订单失败:', error);
            toast.error('创建订单失败: ' + (error.message || '未知错误'));
            
            // 恢复按钮状态
            const submitBtn = document.getElementById('submit-recharge-btn');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = '确认支付';
            }
        }
    },
    
    // 生成订单号
    generateOrderNo: function() {
        // 代码保持不变...
        const now = new Date();
        const timestamp = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, '0'),
            String(now.getDate()).padStart(2, '0'),
            String(now.getHours()).padStart(2, '0'),
            String(now.getMinutes()).padStart(2, '0'),
            String(now.getSeconds()).padStart(2, '0')
        ].join('');
        
        // 6位随机数
        const random = Math.floor(Math.random() * 999999).toString().padStart(6, '0');
        
        return 'P' + timestamp + random;
    },
    
    // 显示支付二维码模态框
    showPaymentModal: function(orderNo, amount) {
        // 创建或获取模态框
        let modal = document.getElementById('payment-qr-modal');
        
        if (!modal) {
            modal = this.createPaymentModal();
        }
        
        // 更新二维码信息
        const qrAmount = document.getElementById('qr-amount');
        const qrOrderNo = document.getElementById('qr-order-no');
        const paymentMethodText = document.getElementById('payment-method-text');
        
        if (qrAmount) qrAmount.textContent = amount;
        if (qrOrderNo) qrOrderNo.textContent = orderNo;
        if (paymentMethodText) {
            paymentMethodText.textContent = 
                this.selectedPaymentMethod === 'wechat' ? '微信' : '支付宝';
        }
        
        // 显示模态框
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modal.classList.add('active');
            });
        });
        
        // 生成二维码（在实际项目中，这应该是由服务器提供的支付二维码URL）
        this.generateQRCode(orderNo);
        
        // 开始倒计时
        this.startExpiryCountdown();
        
        // 开始轮询检查支付状态
        this.startPaymentStatusCheck(orderNo);
    },
    
    // 隐藏支付二维码模态框
    hidePaymentModal: function() {
        const modal = document.getElementById('payment-qr-modal');
        if (modal) {
            modal.classList.remove('active');
            
            // 延迟移除DOM元素，以便动画完成
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        }
        
        // 清除定时器
        if (this.paymentCheckTimer) {
            clearInterval(this.paymentCheckTimer);
            this.paymentCheckTimer = null;
        }
        
        // 清除倒计时
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
            this.countdownTimer = null;
        }
    },
    
    // 生成二维码 (模拟实现)
    generateQRCode: function(orderNo) {
        const qrElement = document.getElementById('payment-qr-code');
        if (!qrElement) return;
        
        // 模拟：在实际项目中使用真实的二维码生成库，例如 qrcode.js
        qrElement.innerHTML = `
            <div style="text-align:center;padding:20px;">
                <svg viewBox="0 0 100 100" width="160" height="160">
                    <rect x="10" y="10" width="80" height="80" fill="none" stroke="#000" />
                    <text x="50" y="50" text-anchor="middle" dominant-baseline="middle" font-size="10">
                        ${this.selectedPaymentMethod === 'wechat' ? '微信' : '支付宝'}支付
                    </text>
                    <text x="50" y="65" text-anchor="middle" dominant-baseline="middle" font-size="8">
                        订单号: ${orderNo.substring(0, 8)}...
                    </text>
                </svg>
            </div>
        `;
    },
    
    // 开始过期时间倒计时
    startExpiryCountdown: function() {
        const expiryElement = document.getElementById('qr-expiry-time');
        if (!expiryElement) return;
        
        // 清除之前的定时器
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
        }
        
        // 设置15分钟倒计时
        let minutes = 15;
        let seconds = 0;
        
        // 更新显示
        const updateExpiry = () => {
            expiryElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        };
        
        updateExpiry();
        
        // 创建倒计时定时器
        this.countdownTimer = setInterval(() => {
            if (seconds > 0) {
                seconds--;
            } else if (minutes > 0) {
                minutes--;
                seconds = 59;
            } else {
                // 倒计时结束
                clearInterval(this.countdownTimer);
                this.countdownTimer = null;
                
                // 订单过期处理
                this.handleOrderExpired();
                return;
            }
            
            updateExpiry();
        }, 1000);
    },
    
    // 处理订单过期
    handleOrderExpired: function() {
        const paymentStatus = document.getElementById('payment-status');
        if (paymentStatus) {
            paymentStatus.textContent = '订单已过期，请重新支付';
            paymentStatus.style.color = '#f5222d';
        }
        
        // 清除支付状态检查定时器
        if (this.paymentCheckTimer) {
            clearInterval(this.paymentCheckTimer);
            this.paymentCheckTimer = null;
        }
    },
    
    // 开始轮询检查支付状态
    startPaymentStatusCheck: function(orderNo) {
        // 代码保持不变...
        const paymentStatus = document.getElementById('payment-status');
        
        // 每3秒检查一次支付状态
        this.paymentCheckTimer = setInterval(async () => {
            try {
                // 查询订单状态
                const { data, error } = await supabase
                    .from('pay_orders')
                    .select('status')
                    .eq('order_no', orderNo)
                    .single();
                
                if (error) throw error;
                
                // 如果订单已支付
                if (data && data.status === 1) {
                    if (paymentStatus) {
                        paymentStatus.textContent = '支付成功，正在处理...';
                        paymentStatus.classList.add('success');
                    }
                    
                    // 清除检查定时器
                    clearInterval(this.paymentCheckTimer);
                    this.paymentCheckTimer = null;
                    
                    // 3秒后关闭模态框
                    setTimeout(() => {
                        this.hidePaymentModal();
                        
                        // 重新加载充值记录
                        this.loadRechargeRecords();
                        
                        // 提示用户支付成功
                        toast.success('充值成功，积分已添加到您的账户');
                        
                        // 刷新个人中心积分显示
                        if (window.ProfileManager) {
                            ProfileManager.loadUserInfo();
                        }
                    }, 3000);
                }
                
                // 如果订单已关闭
                else if (data && data.status === -1) {
                    if (paymentStatus) {
                        paymentStatus.textContent = '订单已取消';
                        paymentStatus.style.color = '#f5222d';
                    }
                    
                    // 清除检查定时器
                    clearInterval(this.paymentCheckTimer);
                    this.paymentCheckTimer = null;
                }
            } catch (error) {
                console.error('检查支付状态失败:', error);
            }
        }, 3000);
    },
    
    // 取消订单
    cancelOrder: async function() {
        try {
            // 获取订单号
            const qrOrderNo = document.getElementById('qr-order-no');
            if (!qrOrderNo) return;
            
            const orderNo = qrOrderNo.textContent;
            if (!orderNo) return;
            
            // 更新订单状态为已关闭
            const { error } = await supabase
                .from('pay_orders')
                .update({ status: -1 })
                .eq('order_no', orderNo);
            
            if (error) throw error;
            
            // 清除支付状态检查定时器
            if (this.paymentCheckTimer) {
                clearInterval(this.paymentCheckTimer);
                this.paymentCheckTimer = null;
            }
            
            // 重新加载充值记录
            await this.loadRechargeRecords();
            
        } catch (error) {
            console.error('取消订单失败:', error);
            toast.error('取消订单失败: ' + (error.message || '未知错误'));
        }
    },
    
    // 模拟支付成功 (仅用于演示)
    simulatePaymentSuccess: async function() {
        try {
            // 获取订单号
            const qrOrderNo = document.getElementById('qr-order-no');
            if (!qrOrderNo) return;
            
            const orderNo = qrOrderNo.textContent;
            if (!orderNo) return;
            
            // 更新订单状态为已支付
            const { error } = await supabase
                .from('pay_orders')
                .update({ 
                    status: 1,
                    paid_at: new Date().toISOString()
                })
                .eq('order_no', orderNo);
            
            if (error) throw error;
            
            toast.info('已模拟支付成功');
        } catch (error) {
            console.error('模拟支付失败:', error);
            toast.error('模拟支付失败: ' + (error.message || '未知错误'));
        }
    }
};

// 将RechargeManager对象挂载到全局window对象
window.RechargeManager = RechargeManager;