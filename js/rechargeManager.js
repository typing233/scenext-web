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
    selectedPaymentMethod: 'wxpay',
    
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

        // 检查移动端用户从支付页面回来后的支付状态
        this.checkMobilePaymentReturn();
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
                            <div class="qr-order-no" style="display:none;">订单号: <span id="qr-order-no">--</span></div>
                            <div class="qr-amount">¥<span id="qr-amount">0</span></div>
                            <div class="qr-expiry">有效期: <span id="qr-expiry-time">15:00</span></div>
                        </div>
                    </div>
                    <div class="payment-help">
                        <p>请使用<span id="payment-method-text">微信</span>扫描二维码完成支付</p>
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
            closeBtn.addEventListener('click',() => {
                this.hidePaymentModal();
                this.cancelOrder();
            });
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hidePaymentModal();
                // 取消订单逻辑
               this.cancelOrder();
               
            });
        }
        
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.hidePaymentModal();
                    this.cancelOrder();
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
                    <td>${record.id}</td>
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
            // 显示加载状态
            const submitBtn = document.getElementById('submit-recharge-btn');
            submitBtn.disabled = true;
            submitBtn.textContent = '生成订单中...';
            
            // 金额转换为分 (元 * 100)
            const totalFee = this.selectedAmount * 100;
            console.log(this.detectDeviceType())
            // API调用创建订单
            // 调用服务器API创建订单并获取支付二维码
            let response = await fetch('https://pay.scenext.cn/creatOrder', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
                },
                body:JSON.stringify({
                    description:"积分充值",
                    total_fee:totalFee,
                    payment_method:this.selectedPaymentMethod,
                    type:"recharge",
                    platform:this.detectDeviceType()
                })
            });

            response = await response.json()
            console.log(response)
            let orderNo = ''
            
            if(response['state']=='success'){
                // 恢复按钮状态
                submitBtn.disabled = false;
                submitBtn.textContent = '确认支付';
                // 获取订单号
                orderNo = response['message']['order_no']
                if(response['message']['type']=='code_url'){
                    // 显示支付二维码模态框
                    const code_url = response['message']['content'];
                    
                    await this.showPaymentModal(orderNo, this.selectedAmount, code_url);
                }else if(response['message']['type']=='web_url'){
                    // 跳转到支付页面
                    const web_url = response['message']['content'];
                    // 创建支付信息存储
                    this.storePaymentInfo(orderNo, this.selectedAmount, this.selectedScores);
                    
                    // 根据设备类型处理不同的支付跳转逻辑
                    if (this.detectDeviceType() === 'h5') {
                        // 移动端直接跳转
                        this.redirectToPayment(web_url, orderNo);
                    } else {
                        // PC端打开新窗口并显示支付引导
                        this.openPaymentWindow(web_url, orderNo, this.selectedAmount);
                    }
                }else if(response['message']['type']=='form_url'){
                    // html form表单提交方式支付
                    const formHtml = response['message']['content'];
                    
                    // 创建支付信息存储
                    this.storePaymentInfo(orderNo, this.selectedAmount, this.selectedScores);
                    
                    // 处理表单提交方式的支付
                    this.handleFormSubmitPayment(formHtml, orderNo);
                }
            } else {
                console.error('创建订单失败:', response);
                toast.error('创建订单失败: ' + (response.message || '未知错误'));
                
                // 恢复按钮状态
                submitBtn.disabled = false;
                submitBtn.textContent = '确认支付';
            }
            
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
    
    // 判断当前是PC还是H5
    detectDeviceType: function() {
        // 使用 userAgent 进行移动设备检测
        const userAgent = navigator.userAgent || window.opera;
        
        // 检测是否是移动设备的正则表达式
        const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
        
        // 如果匹配移动设备正则表达式，返回 'h5'，否则返回 'pc'
        return mobileRegex.test(userAgent) ? 'h5' : 'pc';
    },
    
    // 显示支付二维码模态框
    showPaymentModal: async function(orderNo, amount, code_url) {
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
            paymentMethodText.textContent = this.selectedPaymentMethod === 'wxpay' ? '微信' : '支付宝';
        }
        
        // 显示模态框
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modal.classList.add('active');
            });
        });
        
        // 生成二维码（使用服务器提供的支付二维码URL）
        this.generateQRCode(code_url);
        
        // 开始倒计时
        await this.startExpiryCountdown();
        const paymentStatus = document.getElementById('payment-status');
        // 开始轮询检查支付状态
        this.startPaymentStatusCheck(orderNo,paymentStatus);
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
    
    // 生成二维码
    generateQRCode: function(code_url) {
        const qrElement = document.getElementById('payment-qr-code');
        if (!qrElement) return;
        
        // 清空容器
        qrElement.innerHTML = '';
        
        // 如果没有提供有效的code_url，则显示提示信息
        if (!code_url) {
            qrElement.innerHTML = `
                <div style="text-align:center;padding:20px;">
                    <p>二维码加载失败</p>
                </div>
            `;
            return;
        }
        
        try {
            // 使用QRCode.js库生成二维码
            // 注意：需要在页面中引入QRCode.js库
            new QRCode(qrElement, {
                text: code_url,
                width: 180,
                height: 180,
                colorDark: "#000000",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.H
            });
        } catch (error) {
            console.error('生成二维码失败:', error);
            qrElement.innerHTML = `
                <div style="text-align:center;padding:20px;">
                    <p>二维码生成失败</p>
                </div>
            `;
        }
    },
    
    // 开始过期时间倒计时
    startExpiryCountdown: async function() {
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
        this.countdownTimer = setInterval(async () => {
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
                await this.handleOrderExpired();
                return;
            }
            
            updateExpiry();
        }, 1000);
    },
    
    // 处理订单过期
    handleOrderExpired: async function() {
        const paymentStatus = document.getElementById('payment-status');
        if (paymentStatus) {
            paymentStatus.textContent = '订单已过期，请重新支付';
            paymentStatus.style.color = '#f5222d';
        }
        // 从页面元素中获取订单号
        const qrOrderNo = document.getElementById('qr-order-no');
        if (!qrOrderNo || !qrOrderNo.textContent) {
            console.error('找不到有效的订单号');
            return;
        }
        // 关闭订单
        let response = await fetch('https://pay.scenext.cn/closeOrder/'+qrOrderNo.textContent, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
            }
        });
        response = await response.json()
        console.log(response)
        
        // 清除支付状态检查定时器
        if (this.paymentCheckTimer) {
            clearInterval(this.paymentCheckTimer);
            this.paymentCheckTimer = null;
        }
    },
    
    // 开始轮询检查支付状态
    startPaymentStatusCheck: function(orderNo,paymentStatus) {
        
        // 每2.5秒检查一次支付状态
        this.paymentCheckTimer = setInterval(async () => {
            try {
                // 查询订单状态
                let response = await fetch('https://pay.scenext.cn/queryOrder/'+orderNo, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
                    }
                });
                response = await response.json()
               
                // 如果订单已支付
                if (response['state']=='success' && response['message']=='SUCCESS') {

                    if (paymentStatus) {
                        paymentStatus.textContent = '支付成功，正在处理...';
                        paymentStatus.classList.add('success');
                    }
                    
                    // 清除检查定时器
                    clearInterval(this.paymentCheckTimer);
                    this.paymentCheckTimer = null;
                    
                    // 1.5秒后关闭模态框
                    setTimeout(() => {
                        this.hidePaymentModal(); // 二维码模态框
                        this.hidePaymentGuideModal(); // 支付引导模态框
                        // 重新加载充值记录
                        this.loadRechargeRecords();
                        
                        // 提示用户支付成功
                        toast.success('充值成功，积分已添加到您的账户');
                        
                        // 刷新个人中心积分显示
                        if (window.ProfileManager) {
                            ProfileManager.loadUserInfo();
                        }
                    }, 1500);
                }
                
                // 如果订单已关闭
                else if (response['state']=='success' && response['message']=='CLOSED') {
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
        }, 2500);
    },
    
    // 取消订单
    cancelOrder: async function(orderNo) {
        try {
            // 如果没有传入orderNo，则尝试从元素中获取
            if (!orderNo) {
                // 获取订单号
                const qrOrderNo = document.getElementById('qr-order-no');
                if (!qrOrderNo) return;
                
                orderNo = qrOrderNo.textContent;
                if (!orderNo) return;
            }
            
            // 更新订单状态为已关闭
            let response = await fetch('https://pay.scenext.cn/closeOrder/'+orderNo, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
                }
            });
            response = await response.json()
            console.log(response)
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
    
    // 存储支付信息，用于支付完成后的验证
    storePaymentInfo: function(orderNo, amount, scores) {
        // 将支付相关信息存储在本地，用于支付完成后验证
        const paymentInfo = {
            orderNo: orderNo,
            amount: amount,
            scores: scores,
            timestamp: Date.now(),
            paymentMethod: this.selectedPaymentMethod
        };
        
        // 使用localStorage存储支付信息
        localStorage.setItem('pendingPayment', JSON.stringify(paymentInfo));
    },    // PC端支付 - 打开新窗口并显示支付引导
    openPaymentWindow: function(web_url, orderNo, amount) {
        // 尝试打开支付页面的新窗口
        const payWindow = window.open(web_url, '_blank');
        // 记录URL以便后续使用
        console.log(web_url);
        
        // 创建支付引导模态框
        const modalElement = document.createElement('div');
        modalElement.className = 'payment-guide-modal';
        modalElement.id = 'payment-guide-modal';
        
        // 检测弹窗是否被阻止
        const isPopupBlocked = !payWindow || payWindow.closed || typeof payWindow.closed === 'undefined';
        
        // 设置模态框HTML
        modalElement.innerHTML = `
            <div class="modal-overlay"></div>            
            <div class="modal-content">
                <div class="modal-body">
                    ${isPopupBlocked ? '<div class="popup-blocked-warning">浏览器已阻止弹窗，请点击下方按钮手动跳转到支付页面</div>' : ''}
                    <a href="${web_url}" target="_blank" class="payment-link">
                        前往支付页面
                    </a>
                </div>
                <div class="modal-footer">
                    <div class="payment-status" id="guide-payment-status">等待支付中...</div>
                    <button class="cancel-btn" style="padding: 8px 16px; background-color: #4a90e2; color: white; border: none; border-radius: 4px; font-size: 14px; cursor: pointer; transition: background-color 0.3s; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">我已完成支付</button>
                </div>
            </div>
        `;
        
        // 将模态框添加到body
        document.body.appendChild(modalElement);
        
        // 添加事件监听
        this.initPaymentGuideEvents(modalElement, web_url, orderNo, payWindow);
        
        // 显示模态框
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modalElement.classList.add('active');
            });
        });
        
        const guidePaymentStatus = document.getElementById("guide-payment-status")
        // 开始轮询支付状态
        this.startPaymentStatusCheck(orderNo,guidePaymentStatus);
    },    // 初始化支付引导模态框事件
    initPaymentGuideEvents: function(modal, web_url, orderNo, payWindow) {
        if (!modal) return;
        
        const cancelBtn = modal.querySelector('.cancel-btn');
        const modalOverlay = modal.querySelector('.modal-overlay');
        
        // 取消支付按钮
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hidePaymentGuideModal();
                this.cancelOrder(orderNo);
            });
        }
        
        // 点击遮罩层
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.hidePaymentGuideModal();
                    this.cancelOrder(orderNo);
                }
            });
        }
    },
      // 隐藏支付引导模态框
    hidePaymentGuideModal: function() {
        const modal = document.getElementById('payment-guide-modal');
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
        
        // 重新加载充值记录，以确保显示最新状态
        this.loadRechargeRecords();
    },

    // 移动端支付 - 直接跳转到支付链接
    redirectToPayment: function(web_url, orderNo) {
        // 移动端直接跳转到支付页面
        // 首先设置一个标记，用于用户回到应用时检测支付状态
        sessionStorage.setItem('paymentPending', 'true');
        sessionStorage.setItem('paymentOrderNo', orderNo);
        
        // 跳转到支付链接
        window.location.href = web_url;
    },

    // 检查移动端用户从支付页面回来后的支付状态
    checkMobilePaymentReturn: async function() {
        // 检查是否有待处理的支付
        if (sessionStorage.getItem('paymentPending') === 'true') {
            const orderNo = sessionStorage.getItem('paymentOrderNo');
            
            if (!orderNo) {
                console.error('支付订单号丢失');
                sessionStorage.removeItem('paymentPending');
                return;
            }
            
            // 清除标记
            sessionStorage.removeItem('paymentPending');
            sessionStorage.removeItem('paymentOrderNo');
            
            try {
                // 显示检查中的提示
                toast.info('正在验证支付结果，请稍候...');
                
                // 查询订单状态
                let response = await fetch('https://pay.scenext.cn/queryOrder/' + orderNo, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${JSON.parse(localStorage.getItem('sb-crcncxcxroddtkcfanky-auth-token')).access_token || ''}`
                    }
                });
                response = await response.json();
                
                // 支付成功
                if (response['state'] == 'success' && response['message'] == 'SUCCESS') {
                    toast.success('充值成功，积分已添加到您的账户');
                    
                    // 重新加载充值记录
                    this.loadRechargeRecords();
                    
                    // 刷新个人中心积分显示
                    if (window.ProfileManager) {
                        ProfileManager.loadUserInfo();
                    }
                    
                    // 从localStorage获取之前存储的支付信息
                    const paymentInfoStr = localStorage.getItem('pendingPayment');
                    if (paymentInfoStr) {
                        try {
                            const paymentInfo = JSON.parse(paymentInfoStr);
                            // 清除存储的支付信息
                            localStorage.removeItem('pendingPayment');
                            
                            // 显示成功信息
                            this.showPaymentSuccessMessage(paymentInfo.amount, paymentInfo.scores);
                        } catch (e) {
                            console.error('解析支付信息失败:', e);
                        }
                    }
                } 
                // 支付失败或未完成
                else {
                    toast.warning('支付未完成或已取消');
                }
            } catch (error) {
                console.error('检查支付状态失败:', error);
                toast.error('检查支付状态失败');
            }
        }
    },
    
    // 显示支付成功信息
    showPaymentSuccessMessage: function(amount, scores) {
        // 创建一个临时的成功提示框
        const successElement = document.createElement('div');
        successElement.className = 'payment-success-message';
        successElement.innerHTML = `
            <div class="success-icon">✓</div>
            <h3>充值成功</h3>
            <p>已成功充值 <span class="highlight">¥${amount}</span></p>
            <p>获得 <span class="highlight">${scores.toLocaleString()}</span> 积分</p>
        `;
        
        // 添加到页面
        document.body.appendChild(successElement);
        
        // 显示动画
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                successElement.classList.add('active');
            });
        });
        
        // 3秒后自动移除
        setTimeout(() => {
            successElement.classList.remove('active');
            
            // 等待动画完成后移除元素
            setTimeout(() => {
                if (successElement.parentNode) {
                    successElement.parentNode.removeChild(successElement);
                }
            }, 500);
        }, 3000);
    },

    // 处理表单提交方式的支付
    handleFormSubmitPayment: function(formHtml, orderNo) {
        // 创建一个隐藏的表单容器
        const formContainer = document.createElement('div');
        formContainer.style.position = 'fixed';
        formContainer.style.top = '-9999px';
        formContainer.style.left = '-9999px';
        formContainer.innerHTML = formHtml;
        
        // 添加到页面
        document.body.appendChild(formContainer);
        
        // 找到表单元素
        const form = formContainer.querySelector('form');
        
        if (!form) {
            console.error('支付表单不存在');
            toast.error('创建支付表单失败');
            return;
        }
        
        // 创建支付引导
        this.createFormPaymentGuide(orderNo, this.selectedAmount, form);
        
        // 自动提交表单
        try {
            setTimeout(() => {
                form.submit();
            }, 100);
        } catch (error) {
            console.error('自动提交表单失败:', error);
            toast.error('打开支付页面失败');
        }
    },
    
    // 创建表单支付引导界面
    createFormPaymentGuide: function(orderNo, amount, form) {
        // 创建支付引导模态框
        const modalElement = document.createElement('div');
        modalElement.className = 'payment-guide-modal';
        modalElement.id = 'payment-form-guide-modal';
        
        // 设置模态框HTML
        modalElement.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>跳转到支付页面</h3>
                    <button class="modal-close-btn">×</button>
                </div>
                <div class="modal-body">
                    <div class="payment-guide-container">
                        <div class="payment-icon ${this.selectedPaymentMethod === 'wxpay' ? 'wxpay-icon' : 'alipay-icon'}"></div>
                        <h4>即将跳转到支付页面</h4>
                        <p>订单金额：<span class="guide-amount">¥${amount}</span></p>
                        <p>订单号：<span class="guide-order-no">${orderNo}</span></p>
                        <div class="payment-steps">
                            <p>1. 系统正在自动跳转到支付页面，请稍候...</p>
                            <p>2. 如未自动跳转，请点击下方"手动跳转"按钮</p>
                            <p>3. 支付完成后，请返回本页点击"我已完成支付"</p>
                        </div>
                        <div class="payment-actions">
                            <button class="manual-submit-btn">手动跳转</button>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <div class="payment-status" id="form-payment-status">准备跳转中...</div>
                    <button class="cancel-btn">取消支付</button>
                </div>
            </div>
        `;
        
        // 将模态框添加到body
        document.body.appendChild(modalElement);
        
        // 添加事件监听
        this.initFormPaymentGuideEvents(modalElement, orderNo, form);
        
        // 显示模态框
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modalElement.classList.add('active');
                
                // 更新状态文本
                const statusElement = document.getElementById('form-payment-status');
                if (statusElement) {
                    setTimeout(() => {
                        statusElement.textContent = '正在跳转到支付页面...';
                    }, 500);
                    
                    // 延迟一点显示提示，等待表单提交
                    setTimeout(() => {
                        statusElement.textContent = '如果没有自动跳转，请点击"手动跳转"按钮';
                    }, 3000);
                }
            });
        });
    },
    
    // 初始化表单支付引导事件
    initFormPaymentGuideEvents: function(modal, orderNo, form) {
        if (!modal) return;
        
        const closeBtn = modal.querySelector('.modal-close-btn');
        const cancelBtn = modal.querySelector('.cancel-btn');
        const manualSubmitBtn = modal.querySelector('.manual-submit-btn');
        const modalOverlay = modal.querySelector('.modal-overlay');
        
        // 手动跳转按钮
        if (manualSubmitBtn) {
            manualSubmitBtn.addEventListener('click', () => {
                try {
                    form.submit();
                } catch (error) {
                    console.error('手动提交表单失败:', error);
                    toast.error('打开支付页面失败');
                }
            });
        }
        
        // 关闭按钮
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.hideFormPaymentGuideModal();
                this.cancelOrder(orderNo);
            });
        }
        
        // 取消支付按钮
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.hideFormPaymentGuideModal();
                this.cancelOrder(orderNo);
            });
        }
        
        // 点击遮罩层
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    this.hideFormPaymentGuideModal();
                    this.cancelOrder(orderNo);
                }
            });
        }
    },
    
    // 隐藏表单支付引导模态框
    hideFormPaymentGuideModal: function() {
        const modal = document.getElementById('payment-form-guide-modal');
        if (modal) {
            modal.classList.remove('active');
            
            // 延迟移除DOM元素，以便动画完成
            setTimeout(() => {
                if (modal.parentNode) {
                    modal.parentNode.removeChild(modal);
                }
            }, 300);
        }
    },
};

// 将RechargeManager对象挂载到全局window对象
window.RechargeManager = RechargeManager;