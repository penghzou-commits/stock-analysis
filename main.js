/**
 * main.js - 主入口文件
 * 初始化页面、绑定事件、管理状态
 * 数据来源：腾讯财经/新浪财经实时行情API
 */

import {
    INDUSTRIES, MARKET_MAP, STRATEGIES, SECTORS, CONCEPTS,
    getAllStocks, refreshStockData, filterStocks, sortStocks, searchStocks,
    getIndexData, getIndustryData, getIndustryLeaders,
    generateKlineData, generateMinuteData,
    generateStockKlineData, generateStockMinuteData,
    loadRealtimeData, fetchIndexData, getDataStatus,
    getSectorData, getConceptData, getConceptStocks, getSectorStocks,
} from './stockData.js';

import {
    initMarketChart, initMinuteChart, initDistributionChart,
    initFundFlowChart, initIndustryRankChart, initIndustryBubbleChart,
    initIndustryFlowChart, initCompareChart, resizeAllCharts,
    initSectorRankChart, initSectorFlowChart, initSectorPieChart, initSectorUpDownChart,
    initConceptRankChart, initConceptFlowChart,
    initStockKlineChart, initStockMinuteChart,
} from './charts.js';

// ===== 全局状态 =====
const state = {
    currentTab: 'screener',
    filteredStocks: [],
    sortKey: 'changePercent',
    sortDir: 'desc',
    currentPage: 1,
    pageSize: 20,
    watchlist: JSON.parse(localStorage.getItem('watchlist') || '[]'),
    charts: {},
    dataReady: false,
};

// ===== 动态计算布局偏移量（解决移动端tab内容被遮挡） =====
function adjustLayoutOffsets() {
    const nav = document.getElementById('main-nav');
    const ticker = document.getElementById('index-ticker');
    const main = document.querySelector('.main-content');
    if (!nav || !ticker || !main) return;

    const navHeight = nav.getBoundingClientRect().height;
    ticker.style.top = navHeight + 'px';

    const tickerHeight = ticker.getBoundingClientRect().height;
    main.style.paddingTop = (navHeight + tickerHeight + 8) + 'px';
}

// ===== 初始化 =====
async function init() {
    // 动态调整布局偏移量
    adjustLayoutOffsets();

    populateIndustryFilter();
    populateStrategyButtons();
    bindNavEvents();
    bindFilterEvents();
    bindTableEvents();
    bindModalEvents();
    bindWatchlistEvents();
    updateTime();
    updateMarketStatus();

    // 显示加载状态
    showLoadingState();

    // 加载实时数据
    try {
        await Promise.all([
            loadRealtimeData(),
            fetchIndexData(),
        ]);
        state.dataReady = true;
        hideLoadingState();
        updateTicker();
        updateDataSourceInfo();
        doFilter();
    } catch (err) {
        console.error('数据加载失败:', err);
        showErrorState();
    }

    // 定时刷新（30秒刷新一次实时数据）
    setInterval(async () => {
        try {
            await Promise.all([
                refreshStockData(),
                fetchIndexData(),
            ]);
            updateTicker();
            updateDataSourceInfo();
            if (state.currentTab === 'screener') {
                doFilter();
            }
            if (state.currentTab === 'watchlist') {
                renderWatchlist();
            }
            if (state.currentTab === 'sector') {
                initSectorPanel();
            }
            if (state.currentTab === 'concept') {
                initConceptPanel();
            }
        } catch (e) {
            console.warn('数据刷新失败:', e);
        }
    }, 30000);

    setInterval(updateTime, 1000);

    // 响应式
    window.addEventListener('resize', () => {
        adjustLayoutOffsets();
        resizeAllCharts();
    });
}

// ===== 加载状态管理 =====
function showLoadingState() {
    const tbody = document.getElementById('stock-table-body');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="11" class="text-center py-16">
            <div class="flex flex-col items-center">
                <div class="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p class="text-gray-400 text-sm">正在从腾讯财经/新浪财经获取实时行情数据...</p>
                <p class="text-gray-500 text-xs mt-1">首次加载可能需要几秒钟</p>
            </div>
        </td></tr>`;
    }
    const resultCount = document.getElementById('result-count');
    if (resultCount) resultCount.textContent = '数据加载中...';
}

function hideLoadingState() {
    const status = getDataStatus();
    const resultCount = document.getElementById('result-count');
    if (resultCount) {
        resultCount.textContent = `数据已就绪，共 ${status.stockCount} 只股票`;
    }
}

function showErrorState() {
    const tbody = document.getElementById('stock-table-body');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="11" class="text-center py-16">
            <div class="flex flex-col items-center">
                <i class="ri-error-warning-line text-4xl text-yellow-500 mb-3"></i>
                <p class="text-gray-400 text-sm">行情数据加载失败</p>
                <p class="text-gray-500 text-xs mt-1">请检查网络连接后刷新页面重试</p>
                <button onclick="location.reload()" class="mt-3 px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-500 transition">
                    <i class="ri-refresh-line mr-1"></i>刷新页面
                </button>
            </div>
        </td></tr>`;
    }
}

// 更新数据来源信息
function updateDataSourceInfo() {
    const status = getDataStatus();
    const el = document.getElementById('data-source-info');
    if (el && status.lastUpdate) {
        const timeStr = status.lastUpdate.toLocaleTimeString('zh-CN');
        el.innerHTML = `<i class="ri-live-line text-green-400 mr-1" style="animation: pulse-dot 2s infinite;"></i>实时数据 · 最后更新 ${timeStr} · ${status.stockCount}只`;
    }
}

// ===== 导航切换 =====
function bindNavEvents() {
    document.querySelectorAll('.nav-tab, .mobile-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;
            switchTab(target);
        });
    });
}

function switchTab(tabName) {
    state.currentTab = tabName;
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
    document.querySelectorAll('.mobile-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
    const panel = document.getElementById(`panel-${tabName}`);
    if (panel) {
        panel.classList.remove('hidden');
        panel.classList.add('active');
    }
    setTimeout(() => {
        if (tabName === 'market') initMarketPanel();
        if (tabName === 'watchlist') renderWatchlist();
        if (tabName === 'analysis') initAnalysisPanel();
        if (tabName === 'sector') initSectorPanel();
        if (tabName === 'concept') initConceptPanel();
        resizeAllCharts();
    }, 100);
}

// ===== Ticker 滚动条 =====
function updateTicker() {
    const container = document.getElementById('ticker-items');
    const indices = getIndexData();
    const stocks = getAllStocks().sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent)).slice(0, 10);

    let html = '';
    // 指数
    indices.forEach(idx => {
        const cls = idx.changePercent >= 0 ? 'text-up' : 'text-down';
        const sign = idx.changePercent >= 0 ? '+' : '';
        html += `<span class="ticker-item">
            <span class="text-gray-400 mr-2">${idx.name}</span>
            <span class="${cls} font-medium">${idx.price.toFixed(2)}</span>
            <span class="${cls} ml-1 text-xs">${sign}${idx.changePercent.toFixed(2)}%</span>
        </span>`;
    });
    // 活跃股
    stocks.forEach(s => {
        const cls = s.changePercent >= 0 ? 'text-up' : 'text-down';
        const sign = s.changePercent >= 0 ? '+' : '';
        html += `<span class="ticker-item">
            <span class="text-gray-400 mr-2">${s.name}</span>
            <span class="${cls} font-medium">${s.price.toFixed(2)}</span>
            <span class="${cls} ml-1 text-xs">${sign}${s.changePercent.toFixed(2)}%</span>
        </span>`;
    });
    // 复制一份实现无缝滚动
    if (html) container.innerHTML = html + html;
}

// ===== 时间和市场状态 =====
function updateTime() {
    const now = new Date();
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const el = document.getElementById('current-time');
    if (el) el.textContent = timeStr;
}

function updateMarketStatus() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const day = now.getDay();
    const el = document.getElementById('market-status');
    if (!el) return;

    const isWeekday = day >= 1 && day <= 5;
    const isMorning = (h === 9 && m >= 30) || (h === 10) || (h === 11 && m <= 30);
    const isAfternoon = h >= 13 && h < 15;
    const isTrading = isWeekday && (isMorning || isAfternoon);

    if (isTrading) {
        el.innerHTML = '<i class="ri-radio-button-line animate-pulse mr-1"></i>交易中';
        el.className = 'text-xs px-2 py-1 rounded-full bg-green-900 text-green-400';
    } else {
        el.innerHTML = '<i class="ri-moon-line mr-1"></i>已休市';
        el.className = 'text-xs px-2 py-1 rounded-full bg-gray-800 text-gray-500';
    }
}

// ===== 行业筛选填充 =====
function populateIndustryFilter() {
    const select = document.getElementById('filter-industry');
    INDUSTRIES.forEach(ind => {
        const opt = document.createElement('option');
        opt.value = ind;
        opt.textContent = ind;
        select.appendChild(opt);
    });
}

// ===== 策略按钮 =====
function populateStrategyButtons() {
    const container = document.getElementById('strategy-buttons');
    STRATEGIES.forEach((s, i) => {
        const btn = document.createElement('button');
        btn.className = 'px-3 py-1.5 rounded-lg bg-gray-800 text-gray-300 text-xs hover:bg-gray-700 transition flex items-center space-x-1';
        btn.innerHTML = `<i class="${s.icon}"></i><span>${s.name}</span>`;
        btn.title = s.desc;
        btn.addEventListener('click', () => applyStrategy(i));
        container.appendChild(btn);
    });
}

function applyStrategy(index) {
    const strategy = STRATEGIES[index];
    const f = strategy.filters;
    resetFilters();
    if (f.peMax) document.getElementById('filter-pe-max').value = f.peMax;
    if (f.peMin) document.getElementById('filter-pe-min').value = f.peMin;
    if (f.pbMax) document.getElementById('filter-pb-max').value = f.pbMax;
    if (f.pbMin) document.getElementById('filter-pb-min').value = f.pbMin;
    if (f.roeMin) document.getElementById('filter-roe-min').value = f.roeMin;
    if (f.roeMax) document.getElementById('filter-roe-max').value = f.roeMax;
    if (f.dividendMin) document.getElementById('filter-dividend-min').value = f.dividendMin;
    if (f.dividendMax) document.getElementById('filter-dividend-max').value = f.dividendMax;
    if (f.revenueMin) document.getElementById('filter-revenue-min').value = f.revenueMin;
    if (f.profitMin) document.getElementById('filter-profit-min').value = f.profitMin;
    if (f.changeMin) document.getElementById('filter-change-min').value = f.changeMin;
    if (f.marketcap) document.getElementById('filter-marketcap').value = f.marketcap;
    if (f.volume) document.getElementById('filter-volume').value = f.volume;
    if (f.industries) {
        document.getElementById('filter-industry').value = f.industries[0] || '';
    }
    // 应用策略后自动展开筛选面板
    expandFilterPanel();
    doFilter();
}

// ===== 展开筛选面板 =====
function expandFilterPanel() {
    const collapsible = document.getElementById('filter-collapsible');
    const toggleBtn = document.getElementById('btn-filter-toggle');
    if (!collapsible || !toggleBtn) return;
    const toggleIcon = toggleBtn.querySelector('.filter-toggle-icon');
    const toggleText = toggleBtn.querySelector('.filter-toggle-text');
    const actionBtns = document.querySelectorAll('.filter-action-btn');
    collapsible.classList.remove('collapsed');
    toggleIcon.classList.add('expanded');
    toggleText.textContent = '收起';
    actionBtns.forEach(btn => btn.classList.remove('filter-hidden'));
}

// ===== 筛选事件 =====
function bindFilterEvents() {
    document.getElementById('btn-screen').addEventListener('click', doFilter);
    document.getElementById('btn-reset-filter').addEventListener('click', (e) => {
        e.stopPropagation();
        resetFilters();
        doFilter();
    });
    document.getElementById('btn-quick-strategy').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('strategy-popup').classList.toggle('hidden');
    });
    document.getElementById('btn-export').addEventListener('click', exportResults);

    // 筛选面板折叠/展开
    const toggleBtn = document.getElementById('btn-filter-toggle');
    const toggleHeader = document.getElementById('filter-toggle-header');
    const collapsible = document.getElementById('filter-collapsible');
    const toggleIcon = toggleBtn.querySelector('.filter-toggle-icon');
    const toggleText = toggleBtn.querySelector('.filter-toggle-text');
    const actionBtns = document.querySelectorAll('.filter-action-btn');

    function toggleFilterPanel(e) {
        // 如果点击的是快捷策略或重置按钮本身，不触发折叠
        if (e && (e.target.closest('#btn-quick-strategy') || e.target.closest('#btn-reset-filter'))) {
            return;
        }
        const isCollapsed = collapsible.classList.contains('collapsed');
        if (isCollapsed) {
            collapsible.classList.remove('collapsed');
            toggleIcon.classList.add('expanded');
            toggleText.textContent = '收起';
            actionBtns.forEach(btn => btn.classList.remove('filter-hidden'));
        } else {
            collapsible.classList.add('collapsed');
            toggleIcon.classList.remove('expanded');
            toggleText.textContent = '展开';
            actionBtns.forEach(btn => btn.classList.add('filter-hidden'));
        }
    }

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFilterPanel(e);
    });
    toggleHeader.addEventListener('click', (e) => {
        toggleFilterPanel(e);
    });

    // 默认收起状态，隐藏操作按钮
    actionBtns.forEach(btn => btn.classList.add('filter-hidden'));
}

function resetFilters() {
    document.getElementById('filter-market').value = '';
    document.getElementById('filter-industry').value = '';
    document.getElementById('filter-marketcap').value = '';
    document.getElementById('filter-pe-min').value = '';
    document.getElementById('filter-pe-max').value = '';
    document.getElementById('filter-pb-min').value = '';
    document.getElementById('filter-pb-max').value = '';
    document.getElementById('filter-change-min').value = '';
    document.getElementById('filter-change-max').value = '';
    document.getElementById('filter-volume').value = '';
    document.getElementById('filter-roe-min').value = '';
    document.getElementById('filter-roe-max').value = '';
    document.getElementById('filter-dividend-min').value = '';
    document.getElementById('filter-dividend-max').value = '';
    document.getElementById('filter-revenue-min').value = '';
    document.getElementById('filter-revenue-max').value = '';
    document.getElementById('filter-profit-min').value = '';
    document.getElementById('filter-profit-max').value = '';
    document.getElementById('filter-technical').value = '';
}

function getFilters() {
    return {
        market: document.getElementById('filter-market').value,
        industry: document.getElementById('filter-industry').value,
        marketcap: document.getElementById('filter-marketcap').value,
        peMin: document.getElementById('filter-pe-min').value,
        peMax: document.getElementById('filter-pe-max').value,
        pbMin: document.getElementById('filter-pb-min').value,
        pbMax: document.getElementById('filter-pb-max').value,
        changeMin: document.getElementById('filter-change-min').value,
        changeMax: document.getElementById('filter-change-max').value,
        volume: document.getElementById('filter-volume').value,
        roeMin: document.getElementById('filter-roe-min').value,
        roeMax: document.getElementById('filter-roe-max').value,
        dividendMin: document.getElementById('filter-dividend-min').value,
        dividendMax: document.getElementById('filter-dividend-max').value,
        revenueMin: document.getElementById('filter-revenue-min').value,
        revenueMax: document.getElementById('filter-revenue-max').value,
        profitMin: document.getElementById('filter-profit-min').value,
        profitMax: document.getElementById('filter-profit-max').value,
        technical: document.getElementById('filter-technical').value,
    };
}

function doFilter() {
    if (!state.dataReady) return;
    const filters = getFilters();
    let result = filterStocks(filters);
    result = sortStocks(result, state.sortKey, state.sortDir);
    state.filteredStocks = result;
    state.currentPage = 1;
    renderTable();
    document.getElementById('result-count').textContent = `共筛选出 ${result.length} 只股票`;
    document.getElementById('btn-export').classList.toggle('hidden', result.length === 0);
}

// ===== 表格渲染 =====
function renderTable() {
    const tbody = document.getElementById('stock-table-body');
    const stocks = state.filteredStocks;
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    const pageStocks = stocks.slice(start, end);

    if (pageStocks.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" class="text-center py-12 text-gray-500">
            <i class="ri-search-line text-3xl block mb-2"></i>
            <p>暂无符合条件的股票</p>
            <p class="text-xs mt-1">请调整筛选条件后重试</p>
        </td></tr>`;
        document.getElementById('page-info').textContent = '';
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    tbody.innerHTML = pageStocks.map(s => {
        const cls = s.changePercent > 0 ? 'text-up' : s.changePercent < 0 ? 'text-down' : 'text-flat';
        const sign = s.changePercent > 0 ? '+' : '';
        const isWatched = state.watchlist.includes(s.code);
        const starCls = isWatched ? 'text-yellow-400' : 'text-gray-600';
        const marketBadge = getMarketBadge(s.market);
        return `<tr class="stock-row" data-code="${s.code}">
            <td class="stock-td text-center"><input type="checkbox" class="stock-check accent-blue-500" data-code="${s.code}"></td>
            <td class="stock-td">
                <span class="font-mono text-blue-400">${s.code}</span>
                <span class="${marketBadge.cls} badge ml-1">${marketBadge.text}</span>
            </td>
            <td class="stock-td font-medium truncate">${s.name}</td>
            <td class="stock-td text-right ${cls} font-semibold font-mono">${s.price.toFixed(2)}</td>
            <td class="stock-td text-right">
                <span class="px-2 py-0.5 rounded ${s.changePercent > 0 ? 'bg-up' : s.changePercent < 0 ? 'bg-down' : ''} ${cls} font-medium font-mono">
                    ${sign}${s.changePercent.toFixed(2)}%
                </span>
            </td>
            <td class="stock-td text-right hidden md:table-cell text-gray-300 font-mono">${s.volume.toFixed(2)}亿</td>
            <td class="stock-td text-right hidden lg:table-cell text-gray-300 font-mono">${formatMarketCap(s.marketCap)}</td>
            <td class="stock-td text-right hidden lg:table-cell font-mono ${s.pe < 0 ? 'text-gray-500' : 'text-gray-300'}">${s.pe < 0 ? '亏损' : s.pe.toFixed(1)}</td>
            <td class="stock-td text-right hidden xl:table-cell text-gray-300 font-mono">${s.pb.toFixed(2)}</td>
            <td class="stock-td text-right hidden xl:table-cell ${s.roe > 15 ? 'text-yellow-400' : 'text-gray-300'} font-mono">${s.roe.toFixed(1)}%</td>
            <td class="stock-td text-center">
                <button class="watch-btn p-1 rounded hover:bg-gray-800 transition ${starCls}" data-code="${s.code}" title="${isWatched ? '取消自选' : '加入自选'}">
                    <i class="${isWatched ? 'ri-star-fill' : 'ri-star-line'}"></i>
                </button>
            </td>
        </tr>`;
    }).join('');

    const totalPages = Math.ceil(stocks.length / state.pageSize);
    document.getElementById('page-info').textContent = `第 ${state.currentPage}/${totalPages} 页，共 ${stocks.length} 条`;
    renderPagination(totalPages);
}

function getMarketBadge(market) {
    switch (market) {
        case 'sh_main': return { text: '沪', cls: 'badge-blue' };
        case 'sz_main': return { text: '深', cls: 'badge-purple' };
        case 'cyb': return { text: '创', cls: 'badge-red' };
        case 'kcb': return { text: '科', cls: 'badge-yellow' };
        case 'bj': return { text: '北', cls: 'badge-green' };
        default: return { text: '', cls: '' };
    }
}

function formatMarketCap(cap) {
    if (cap >= 10000) return (cap / 10000).toFixed(1) + '万亿';
    if (cap >= 1) return cap.toFixed(0) + '亿';
    return (cap * 100).toFixed(0) + '万';
}

function renderPagination(totalPages) {
    const container = document.getElementById('pagination');
    if (totalPages <= 1) { container.innerHTML = ''; return; }

    let html = `<span class="page-btn ${state.currentPage === 1 ? 'disabled' : ''}" data-page="prev"><i class="ri-arrow-left-s-line"></i></span>`;

    const maxVisible = 5;
    let startPage = Math.max(1, state.currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage < maxVisible - 1) startPage = Math.max(1, endPage - maxVisible + 1);

    if (startPage > 1) html += `<span class="page-btn" data-page="1">1</span><span class="text-gray-600 px-1">...</span>`;
    for (let i = startPage; i <= endPage; i++) {
        html += `<span class="page-btn ${i === state.currentPage ? 'active' : ''}" data-page="${i}">${i}</span>`;
    }
    if (endPage < totalPages) html += `<span class="text-gray-600 px-1">...</span><span class="page-btn" data-page="${totalPages}">${totalPages}</span>`;

    html += `<span class="page-btn ${state.currentPage === totalPages ? 'disabled' : ''}" data-page="next"><i class="ri-arrow-right-s-line"></i></span>`;
    container.innerHTML = html;
}

// ===== 表格事件 =====
function bindTableEvents() {
    document.querySelectorAll('.stock-th.sortable').forEach(th => {
        th.addEventListener('click', () => {
            const key = th.dataset.sort;
            if (state.sortKey === key) {
                state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
            } else {
                state.sortKey = key;
                state.sortDir = 'desc';
            }
            document.querySelectorAll('.stock-th.sortable').forEach(t => t.classList.remove('sort-asc', 'sort-desc'));
            th.classList.add(state.sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
            state.filteredStocks = sortStocks(state.filteredStocks, state.sortKey, state.sortDir);
            renderTable();
        });
    });

    document.getElementById('pagination').addEventListener('click', (e) => {
        const btn = e.target.closest('.page-btn');
        if (!btn || btn.classList.contains('disabled')) return;
        const page = btn.dataset.page;
        if (page === 'prev') state.currentPage = Math.max(1, state.currentPage - 1);
        else if (page === 'next') state.currentPage++;
        else state.currentPage = +page;
        renderTable();
    });

    document.getElementById('stock-table-body').addEventListener('click', (e) => {
        const watchBtn = e.target.closest('.watch-btn');
        if (watchBtn) {
            e.stopPropagation();
            toggleWatchlist(watchBtn.dataset.code);
            return;
        }
        if (e.target.classList.contains('stock-check')) return;
        const row = e.target.closest('.stock-row');
        if (row) openStockDetail(row.dataset.code);
    });

    document.getElementById('select-all').addEventListener('change', (e) => {
        document.querySelectorAll('.stock-check').forEach(cb => cb.checked = e.target.checked);
    });
}

// ===== 股票详情弹窗 =====
function bindModalEvents() {
    document.getElementById('modal-overlay').addEventListener('click', closeModal);
    document.getElementById('modal-close').addEventListener('click', closeModal);
}

function openStockDetail(code) {
    const stock = getAllStocks().find(s => s.code === code);
    if (!stock) return;

    const modal = document.getElementById('stock-detail-modal');
    const content = document.getElementById('modal-content');
    modal.classList.remove('hidden');
    setTimeout(() => content.classList.add('show'), 10);

    document.getElementById('detail-name').textContent = stock.name;
    document.getElementById('detail-code').textContent = `${stock.code} | ${MARKET_MAP[stock.market] || ''} | ${stock.industry} | ${stock.sector || ''}`;

    const cls = stock.changePercent > 0 ? 'text-up' : stock.changePercent < 0 ? 'text-down' : 'text-flat';
    const sign = stock.changePercent > 0 ? '+' : '';

    // 数据来源标记
    const dataTag = stock._realtime
        ? '<span class="badge badge-green ml-2">实时数据</span>'
        : '<span class="badge badge-yellow ml-2">缓存数据</span>';

    // 概念标签
    const conceptTags = (stock.concepts || []).map(c => `<span class="badge badge-purple mr-1 mb-1">${c}</span>`).join('');

    document.getElementById('detail-body').innerHTML = `
        <!-- 数据来源标记 -->
        <div class="flex items-center text-xs text-gray-500 mb-2">
            <i class="ri-live-line text-green-400 mr-1"></i>数据来源：腾讯财经实时行情${stock._date ? ' · ' + stock._date : ''}${dataTag}
        </div>

        <!-- 板块与概念标签 -->
        <div class="flex flex-wrap items-center gap-1 mb-2">
            <span class="badge badge-blue mr-1">${stock.sector || ''}</span>
            ${conceptTags}
        </div>

        <!-- 价格区 -->
        <div class="flex items-end space-x-4 mb-2">
            <span class="${cls} text-4xl font-bold">${stock.price.toFixed(2)}</span>
            <div class="${cls}">
                <span class="text-lg font-medium">${sign}${stock.change.toFixed(2)}</span>
                <span class="text-lg font-medium ml-1">${sign}${stock.changePercent.toFixed(2)}%</span>
            </div>
        </div>

        <!-- 基本行情 -->
        <div class="grid grid-cols-4 gap-3 p-4 rounded-xl bg-gray-800 bg-opacity-50">
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">今开</div>
                <div class="text-sm font-medium">${stock.open.toFixed(2)}</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">最高</div>
                <div class="text-sm font-medium text-up">${stock.high.toFixed(2)}</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">最低</div>
                <div class="text-sm font-medium text-down">${stock.low.toFixed(2)}</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">昨收</div>
                <div class="text-sm font-medium">${stock.prevClose.toFixed(2)}</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">成交额</div>
                <div class="text-sm font-medium">${stock.volume.toFixed(2)}亿</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">换手率</div>
                <div class="text-sm font-medium">${stock.turnover}%</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">振幅</div>
                <div class="text-sm font-medium">${stock.amplitude}%</div>
            </div>
            <div class="text-center">
                <div class="text-xs text-gray-500 mb-1">总市值</div>
                <div class="text-sm font-medium">${formatMarketCap(stock.marketCap)}</div>
            </div>
        </div>

        <!-- K线走势图 -->
        <div>
            <div class="flex items-center justify-between mb-3">
                <h4 class="text-sm font-semibold flex items-center"><i class="ri-stock-line text-blue-400 mr-2"></i>K线走势</h4>
                <div class="flex space-x-1" id="detail-kline-period-btns">
                    <button class="detail-kline-period-btn active" data-period="1d">日K</button>
                    <button class="detail-kline-period-btn" data-period="1w">周K</button>
                    <button class="detail-kline-period-btn" data-period="1m">月K</button>
                    <button class="detail-kline-period-btn" data-period="min">分时</button>
                </div>
            </div>
            <div id="detail-kline-chart" style="height:360px; width:100%;"></div>
            <div class="flex items-center justify-between mt-2 text-xs text-gray-500">
                <span><i class="ri-information-line mr-1"></i>鼠标滚轮/触摸缩放 · 拖拽底部滑块调整范围</span>
                <span>MA5 <span style="color:#eab308;">━</span> MA10 <span style="color:#3b82f6;">━</span> MA20 <span style="color:#a855f7;">━</span></span>
            </div>
        </div>

        <!-- 估值指标 -->
        <div>
            <h4 class="text-sm font-semibold mb-3 flex items-center"><i class="ri-bar-chart-box-line text-blue-400 mr-2"></i>估值指标</h4>
            <div class="grid grid-cols-3 gap-3">
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50 text-center">
                    <div class="text-xs text-gray-500 mb-1">PE(TTM)</div>
                    <div class="text-lg font-bold ${stock.pe < 0 ? 'text-gray-500' : stock.pe < 15 ? 'text-green-400' : stock.pe < 30 ? 'text-yellow-400' : 'text-red-400'}">${stock.pe < 0 ? '亏损' : stock.pe.toFixed(1)}</div>
                </div>
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50 text-center">
                    <div class="text-xs text-gray-500 mb-1">PB</div>
                    <div class="text-lg font-bold ${stock.pb < 1 ? 'text-green-400' : stock.pb < 3 ? 'text-yellow-400' : 'text-red-400'}">${stock.pb.toFixed(2)}</div>
                </div>
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50 text-center">
                    <div class="text-xs text-gray-500 mb-1">股息率</div>
                    <div class="text-lg font-bold ${stock.dividend > 3 ? 'text-green-400' : 'text-gray-300'}">${stock.dividend.toFixed(1)}%</div>
                </div>
            </div>
        </div>

        <!-- 财务指标 -->
        <div>
            <h4 class="text-sm font-semibold mb-3 flex items-center"><i class="ri-funds-line text-green-400 mr-2"></i>财务指标</h4>
            <div class="grid grid-cols-2 gap-3">
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50">
                    <div class="flex justify-between items-center">
                        <span class="text-xs text-gray-500">ROE</span>
                        <span class="font-bold ${stock.roe > 15 ? 'text-yellow-400' : 'text-gray-300'}">${stock.roe.toFixed(1)}%</span>
                    </div>
                    <div class="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div class="h-full rounded-full ${stock.roe > 15 ? 'bg-yellow-500' : 'bg-gray-500'}" style="width:${Math.min(stock.roe / 40 * 100, 100)}%"></div>
                    </div>
                </div>
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50">
                    <div class="flex justify-between items-center">
                        <span class="text-xs text-gray-500">营收增长</span>
                        <span class="font-bold ${stock.revenueGrowth > 0 ? 'text-up' : 'text-down'}">${stock.revenueGrowth > 0 ? '+' : ''}${stock.revenueGrowth.toFixed(1)}%</span>
                    </div>
                    <div class="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div class="h-full rounded-full ${stock.revenueGrowth > 0 ? 'bg-red-500' : 'bg-green-500'}" style="width:${Math.min(Math.abs(stock.revenueGrowth) / 50 * 100, 100)}%"></div>
                    </div>
                </div>
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50">
                    <div class="flex justify-between items-center">
                        <span class="text-xs text-gray-500">净利润增长</span>
                        <span class="font-bold ${stock.profitGrowth > 0 ? 'text-up' : 'text-down'}">${stock.profitGrowth > 0 ? '+' : ''}${stock.profitGrowth.toFixed(1)}%</span>
                    </div>
                    <div class="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div class="h-full rounded-full ${stock.profitGrowth > 0 ? 'bg-red-500' : 'bg-green-500'}" style="width:${Math.min(Math.abs(stock.profitGrowth) / 80 * 100, 100)}%"></div>
                    </div>
                </div>
                <div class="p-3 rounded-xl bg-gray-800 bg-opacity-50">
                    <div class="flex justify-between items-center">
                        <span class="text-xs text-gray-500">5日涨跌</span>
                        <span class="font-bold ${stock.change5d > 0 ? 'text-up' : 'text-down'}">${stock.change5d > 0 ? '+' : ''}${stock.change5d.toFixed(2)}%</span>
                    </div>
                    <div class="mt-2 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div class="h-full rounded-full ${stock.change5d > 0 ? 'bg-red-500' : 'bg-green-500'}" style="width:${Math.min(Math.abs(stock.change5d) / 20 * 100, 100)}%"></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 投资评级 -->
        <div>
            <h4 class="text-sm font-semibold mb-3 flex items-center"><i class="ri-star-line text-yellow-400 mr-2"></i>综合评分</h4>
            ${renderStockScore(stock)}
        </div>

        <!-- 操作按钮 -->
        <div class="flex space-x-3">
            <button class="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:from-blue-500 hover:to-purple-500 transition-all text-sm detail-watch-btn" data-code="${stock.code}">
                <i class="${state.watchlist.includes(stock.code) ? 'ri-star-fill' : 'ri-star-line'} mr-1"></i>
                ${state.watchlist.includes(stock.code) ? '已加自选' : '加入自选'}
            </button>
        </div>
    `;

    const detailWatchBtn = document.querySelector('.detail-watch-btn');
    if (detailWatchBtn) {
        detailWatchBtn.addEventListener('click', () => {
            toggleWatchlist(detailWatchBtn.dataset.code);
            openStockDetail(code);
        });
    }

    // 初始化K线图
    setTimeout(() => {
        const chartContainer = document.getElementById('detail-kline-chart');
        if (!chartContainer) return;

        // 默认显示日K
        const klineData = generateStockKlineData(stock, '1d', 120);
        initStockKlineChart(chartContainer, klineData, stock.name);

        // 周期切换按钮事件
        const periodBtns = document.getElementById('detail-kline-period-btns');
        if (periodBtns) {
            periodBtns.addEventListener('click', (e) => {
                const btn = e.target.closest('.detail-kline-period-btn');
                if (!btn) return;
                // 切换active状态
                periodBtns.querySelectorAll('.detail-kline-period-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const period = btn.dataset.period;
                if (period === 'min') {
                    // 分时图
                    const minuteData = generateStockMinuteData(stock);
                    initStockMinuteChart(chartContainer, minuteData, stock.prevClose);
                } else {
                    // K线图
                    const days = period === '1d' ? 120 : period === '1w' ? 104 : 60;
                    const data = generateStockKlineData(stock, period, days);
                    initStockKlineChart(chartContainer, data, stock.name);
                }
            });
        }
    }, 200);
}

function renderStockScore(stock) {
    let score = 50;
    if (stock.pe > 0 && stock.pe < 15) score += 10;
    if (stock.pe > 0 && stock.pe < 25) score += 5;
    if (stock.roe > 15) score += 15;
    if (stock.roe > 25) score += 5;
    if (stock.dividend > 3) score += 10;
    if (stock.profitGrowth > 20) score += 10;
    if (stock.revenueGrowth > 10) score += 5;
    if (stock.pb < 1.5) score += 5;
    if (stock.pe < 0) score -= 20;
    if (stock.profitGrowth < -20) score -= 15;
    score = Math.max(10, Math.min(100, score));

    const level = score >= 80 ? '优秀' : score >= 60 ? '良好' : score >= 40 ? '一般' : '较差';
    const color = score >= 80 ? 'text-green-400' : score >= 60 ? 'text-blue-400' : score >= 40 ? 'text-yellow-400' : 'text-red-400';
    const bgColor = score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-blue-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500';

    const dimensions = [
        { name: '估值', val: stock.pe > 0 && stock.pe < 20 ? 80 : stock.pe > 0 ? 50 : 20 },
        { name: '盈利', val: stock.roe > 15 ? 85 : stock.roe > 0 ? 55 : 20 },
        { name: '成长', val: stock.profitGrowth > 20 ? 90 : stock.profitGrowth > 0 ? 60 : 25 },
        { name: '分红', val: stock.dividend > 3 ? 85 : stock.dividend > 1 ? 55 : 20 },
    ];

    return `
        <div class="flex items-center space-x-4 mb-3">
            <div class="text-3xl font-bold ${color}">${score}</div>
            <div>
                <div class="${color} font-medium">${level}</div>
                <div class="text-xs text-gray-500">基于多维度量化评估</div>
            </div>
        </div>
        <div class="space-y-2">
            ${dimensions.map(d => `
                <div class="flex items-center space-x-3">
                    <span class="text-xs text-gray-500 w-8">${d.name}</span>
                    <div class="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div class="h-full rounded-full ${bgColor}" style="width:${d.val}%; opacity:0.7"></div>
                    </div>
                    <span class="text-xs text-gray-400 w-8 text-right">${d.val}</span>
                </div>
            `).join('')}
        </div>
    `;
}

function closeModal() {
    const content = document.getElementById('modal-content');
    content.classList.remove('show');
    setTimeout(() => {
        document.getElementById('stock-detail-modal').classList.add('hidden');
    }, 300);
}

// ===== 自选股 =====
function toggleWatchlist(code) {
    const idx = state.watchlist.indexOf(code);
    if (idx >= 0) {
        state.watchlist.splice(idx, 1);
    } else {
        state.watchlist.push(code);
    }
    localStorage.setItem('watchlist', JSON.stringify(state.watchlist));
    renderTable();
    if (state.currentTab === 'watchlist') renderWatchlist();
}

function bindWatchlistEvents() {
    const input = document.getElementById('add-stock-input');
    const suggestions = document.getElementById('search-suggestions');

    input.addEventListener('input', () => {
        const kw = input.value.trim();
        if (!kw) { suggestions.classList.add('hidden'); return; }
        const results = searchStocks(kw);
        if (results.length === 0) { suggestions.classList.add('hidden'); return; }
        suggestions.classList.remove('hidden');
        suggestions.innerHTML = results.map(s => {
            const cls = s.changePercent >= 0 ? 'text-up' : 'text-down';
            return `<div class="px-3 py-2 hover:bg-gray-700 cursor-pointer flex justify-between items-center text-sm suggestion-item" data-code="${s.code}">
                <div><span class="text-blue-400 font-mono mr-2">${s.code}</span><span>${s.name}</span></div>
                <span class="${cls}">${s.changePercent >= 0 ? '+' : ''}${s.changePercent.toFixed(2)}%</span>
            </div>`;
        }).join('');
    });

    suggestions.addEventListener('click', (e) => {
        const item = e.target.closest('.suggestion-item');
        if (item) {
            const code = item.dataset.code;
            if (!state.watchlist.includes(code)) {
                toggleWatchlist(code);
            }
            input.value = '';
            suggestions.classList.add('hidden');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#add-stock-input') && !e.target.closest('#search-suggestions')) {
            suggestions.classList.add('hidden');
        }
    });
}

function renderWatchlist() {
    const grid = document.getElementById('watchlist-grid');
    const empty = document.getElementById('watchlist-empty');
    const compareSection = document.getElementById('watchlist-compare');
    const allStocks = getAllStocks();
    const watchStocks = state.watchlist.map(code => allStocks.find(s => s.code === code)).filter(Boolean);

    if (watchStocks.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        compareSection.classList.add('hidden');
        return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = watchStocks.map(s => {
        const cls = s.changePercent > 0 ? 'text-up' : s.changePercent < 0 ? 'text-down' : 'text-flat';
        const sign = s.changePercent > 0 ? '+' : '';
        const bgCls = s.changePercent > 0 ? 'border-red-900' : s.changePercent < 0 ? 'border-green-900' : '';
        return `<div class="watchlist-card ${bgCls}" data-code="${s.code}">
            <button class="remove-btn w-6 h-6 rounded bg-gray-800 flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-900 hover:bg-opacity-30 transition text-xs" data-code="${s.code}">
                <i class="ri-close-line"></i>
            </button>
            <div class="flex justify-between items-start mb-3">
                <div>
                    <div class="font-semibold">${s.name}</div>
                    <div class="text-xs text-gray-500 font-mono">${s.code}</div>
                </div>
                <span class="badge ${s.changePercent > 0 ? 'badge-red' : s.changePercent < 0 ? 'badge-green' : 'badge-blue'}">${s.industry}</span>
            </div>
            <div class="${cls} text-2xl font-bold mb-1">${s.price.toFixed(2)}</div>
            <div class="flex items-center space-x-2 mb-3">
                <span class="${cls} text-sm font-medium">${sign}${s.change.toFixed(2)}</span>
                <span class="px-1.5 py-0.5 rounded text-xs ${s.changePercent > 0 ? 'bg-up' : s.changePercent < 0 ? 'bg-down' : ''} ${cls}">${sign}${s.changePercent.toFixed(2)}%</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-xs">
                <div><span class="text-gray-500">市值</span><div class="font-medium mt-0.5">${formatMarketCap(s.marketCap)}</div></div>
                <div><span class="text-gray-500">PE</span><div class="font-medium mt-0.5">${s.pe < 0 ? '亏损' : s.pe.toFixed(1)}</div></div>
                <div><span class="text-gray-500">ROE</span><div class="font-medium mt-0.5">${s.roe.toFixed(1)}%</div></div>
            </div>
        </div>`;
    }).join('');

    grid.querySelectorAll('.watchlist-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.remove-btn')) {
                toggleWatchlist(e.target.closest('.remove-btn').dataset.code);
                return;
            }
            openStockDetail(card.dataset.code);
        });
    });

    if (watchStocks.length >= 2) {
        compareSection.classList.remove('hidden');
        const names = watchStocks.slice(0, 6).map(s => s.name);
        setTimeout(() => initCompareChart(document.getElementById('compare-chart'), names), 100);
    } else {
        compareSection.classList.add('hidden');
    }
}

// ===== 大盘行情面板 =====
function initMarketPanel() {
    const klineData = generateKlineData(120);
    const minuteData = generateMinuteData();
    const stocks = getAllStocks();

    state.charts.market = initMarketChart(document.getElementById('market-chart'), klineData);
    initDistributionChart(document.getElementById('distribution-chart'), stocks);

    const upCount = stocks.filter(s => s.changePercent > 0).length;
    const downCount = stocks.filter(s => s.changePercent < 0).length;
    const flatCount = stocks.length - upCount - downCount;
    document.getElementById('up-count').textContent = upCount;
    document.getElementById('down-count').textContent = downCount;
    document.getElementById('flat-count').textContent = flatCount;

    initFundFlowChart(document.getElementById('fund-flow-chart'));
    renderHeatmap();

    document.getElementById('chart-period-btns').addEventListener('click', (e) => {
        const btn = e.target.closest('.chart-period-btn');
        if (!btn) return;
        document.querySelectorAll('.chart-period-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const period = btn.dataset.period;
        if (period === 'min') {
            initMinuteChart(document.getElementById('market-chart'), minuteData);
        } else {
            const days = period === '1d' ? 120 : period === '1w' ? 250 : 500;
            const data = generateKlineData(days);
            state.charts.market = initMarketChart(document.getElementById('market-chart'), data);
        }
    });
}

function renderHeatmap() {
    const container = document.getElementById('heatmap-container');
    const industryData = getIndustryData();
    container.innerHTML = industryData.map(d => {
        const intensity = Math.min(Math.abs(d.change) / 5, 1);
        let bg;
        if (d.change > 0) {
            bg = `rgba(239, 68, 68, ${0.15 + intensity * 0.55})`;
        } else if (d.change < 0) {
            bg = `rgba(34, 197, 94, ${0.15 + intensity * 0.55})`;
        } else {
            bg = 'rgba(107, 114, 128, 0.2)';
        }
        const cls = d.change > 0 ? 'text-up' : d.change < 0 ? 'text-down' : 'text-flat';
        return `<div class="heatmap-block" style="background:${bg}">
            <div class="text-xs font-medium mb-1 truncate">${d.name}</div>
            <div class="${cls} text-sm font-bold">${d.change > 0 ? '+' : ''}${d.change.toFixed(2)}%</div>
        </div>`;
    }).join('');
}

// ===== 行业分析面板 =====
function initAnalysisPanel() {
    const industryData = getIndustryData();
    initIndustryRankChart(document.getElementById('industry-rank-chart'), industryData);
    initIndustryBubbleChart(document.getElementById('industry-bubble-chart'), industryData);
    initIndustryFlowChart(document.getElementById('industry-flow-chart'), industryData);
    renderIndustryLeaders();
}

function renderIndustryLeaders() {
    const container = document.getElementById('industry-leaders');
    const leaders = getIndustryLeaders();
    const allStocks = getAllStocks();

    container.innerHTML = leaders.map(l => {
        const stocksHtml = l.stocks.map(ls => {
            const stock = allStocks.find(s => s.code === ls.code);
            if (!stock) return '';
            const cls = stock.changePercent > 0 ? 'text-up' : stock.changePercent < 0 ? 'text-down' : 'text-flat';
            const sign = stock.changePercent > 0 ? '+' : '';
            return `<div class="flex justify-between items-center py-1.5 border-b border-gray-800 last:border-0 cursor-pointer hover:bg-gray-800 hover:bg-opacity-50 rounded px-2 -mx-2 transition leader-stock" data-code="${stock.code}">
                <div class="flex items-center space-x-2">
                    <span class="text-xs text-blue-400 font-mono">${stock.code}</span>
                    <span class="text-sm">${stock.name}</span>
                </div>
                <span class="${cls} text-sm font-medium">${sign}${stock.changePercent.toFixed(2)}%</span>
            </div>`;
        }).join('');

        return `<div class="leader-card">
            <div class="flex items-center space-x-2 mb-3">
                <i class="ri-vip-crown-line text-yellow-400"></i>
                <span class="font-semibold text-sm">${l.industry}</span>
            </div>
            ${stocksHtml}
        </div>`;
    }).join('');

    container.querySelectorAll('.leader-stock').forEach(el => {
        el.addEventListener('click', () => openStockDetail(el.dataset.code));
    });
}

// ===== 板块分析面板 =====
function initSectorPanel() {
    const sectorData = getSectorData();
    renderSectorOverviewCards(sectorData);
    initSectorRankChart(document.getElementById('sector-rank-chart'), sectorData);
    initSectorFlowChart(document.getElementById('sector-flow-chart'), sectorData);
    initSectorPieChart(document.getElementById('sector-pie-chart'), sectorData);
    initSectorUpDownChart(document.getElementById('sector-updown-chart'), sectorData);
    initSectorDetailSelect(sectorData);
}

function renderSectorOverviewCards(sectorData) {
    const container = document.getElementById('sector-overview-cards');
    container.innerHTML = sectorData.map(s => {
        const cls = s.change > 0 ? 'text-up' : s.change < 0 ? 'text-down' : 'text-flat';
        const sign = s.change > 0 ? '+' : '';
        const borderCls = s.change > 0 ? 'border-red-900' : s.change < 0 ? 'border-green-900' : 'border-gray-700';
        const bgGrad = s.change > 0
            ? 'background: linear-gradient(135deg, rgba(239,68,68,0.08) 0%, rgba(17,24,39,0.6) 100%);'
            : s.change < 0
            ? 'background: linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(17,24,39,0.6) 100%);'
            : 'background: rgba(17,24,39,0.6);';
        return `<div class="sector-overview-card rounded-xl border ${borderCls} p-4 cursor-pointer transition-all hover:scale-105 hover:shadow-lg" style="${bgGrad}" data-sector="${s.name}">
            <div class="text-sm font-semibold mb-1 truncate">${s.name}</div>
            <div class="${cls} text-xl font-bold mb-1">${sign}${s.change}%</div>
            <div class="flex items-center justify-between text-xs text-gray-500">
                <span class="text-up">${s.upCount}↑</span>
                <span class="text-down">${s.downCount}↓</span>
                <span>${s.stockCount}只</span>
            </div>
        </div>`;
    }).join('');

    // 点击卡片切换成分股
    container.querySelectorAll('.sector-overview-card').forEach(card => {
        card.addEventListener('click', () => {
            const sectorName = card.dataset.sector;
            const select = document.getElementById('sector-detail-select');
            select.value = sectorName;
            renderSectorStocks(sectorName);
            select.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

function initSectorDetailSelect(sectorData) {
    const select = document.getElementById('sector-detail-select');
    select.innerHTML = sectorData.map(s => `<option value="${s.name}">${s.name} (${s.stockCount}只)</option>`).join('');
    select.addEventListener('change', () => renderSectorStocks(select.value));
    if (sectorData.length > 0) renderSectorStocks(sectorData[0].name);
}

function renderSectorStocks(sectorName) {
    const stocks = getSectorStocks(sectorName);
    const container = document.getElementById('sector-stocks-grid');
    if (stocks.length === 0) {
        container.innerHTML = '<div class="col-span-full text-center py-8 text-gray-500">暂无成分股数据</div>';
        return;
    }
    container.innerHTML = stocks.sort((a, b) => b.changePercent - a.changePercent).map(s => {
        const cls = s.changePercent > 0 ? 'text-up' : s.changePercent < 0 ? 'text-down' : 'text-flat';
        const sign = s.changePercent > 0 ? '+' : '';
        const bgCls = s.changePercent > 0 ? 'border-red-900 border-opacity-30' : s.changePercent < 0 ? 'border-green-900 border-opacity-30' : 'border-gray-700';
        return `<div class="sector-stock-card rounded-xl border ${bgCls} p-3 cursor-pointer transition-all hover:bg-gray-800 hover:bg-opacity-50" style="background: rgba(17,24,39,0.5);" data-code="${s.code}">
            <div class="flex justify-between items-start mb-2">
                <div>
                    <div class="font-medium text-sm">${s.name}</div>
                    <div class="text-xs text-gray-500 font-mono">${s.code}</div>
                </div>
                <span class="badge ${s.changePercent > 0 ? 'badge-red' : s.changePercent < 0 ? 'badge-green' : 'badge-blue'}">${s.industry}</span>
            </div>
            <div class="flex justify-between items-end">
                <span class="${cls} text-lg font-bold">${s.price.toFixed(2)}</span>
                <span class="px-2 py-0.5 rounded text-xs ${s.changePercent > 0 ? 'bg-up' : s.changePercent < 0 ? 'bg-down' : ''} ${cls} font-medium">${sign}${s.changePercent.toFixed(2)}%</span>
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
                ${(s.concepts || []).slice(0, 3).map(c => `<span class="text-xs px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">${c}</span>`).join('')}
            </div>
        </div>`;
    }).join('');

    container.querySelectorAll('.sector-stock-card').forEach(card => {
        card.addEventListener('click', () => openStockDetail(card.dataset.code));
    });
}

// ===== 概念分析面板 =====
function initConceptPanel() {
    const conceptData = getConceptData();
    renderConceptTags(conceptData);
    initConceptRankChart(document.getElementById('concept-rank-chart'), conceptData);
    initConceptFlowChart(document.getElementById('concept-flow-chart'), conceptData);
    renderConceptHeatmap(conceptData);
    initConceptDetailSelect(conceptData);
}

function renderConceptTags(conceptData) {
    const container = document.getElementById('concept-tags');
    container.innerHTML = conceptData.map(c => {
        const cls = c.change > 0 ? 'text-up' : c.change < 0 ? 'text-down' : 'text-flat';
        const sign = c.change > 0 ? '+' : '';
        const size = c.stockCount >= 10 ? 'text-base px-4 py-2' : c.stockCount >= 5 ? 'text-sm px-3 py-1.5' : 'text-xs px-2.5 py-1';
        const bgColor = c.change > 0
            ? `rgba(239,68,68,${Math.min(0.1 + Math.abs(c.change) * 0.05, 0.35)})`
            : c.change < 0
            ? `rgba(34,197,94,${Math.min(0.1 + Math.abs(c.change) * 0.05, 0.35)})`
            : 'rgba(107,114,128,0.15)';
        const borderColor = c.change > 0 ? 'border-red-800' : c.change < 0 ? 'border-green-800' : 'border-gray-700';
        return `<span class="concept-tag ${size} rounded-lg border ${borderColor} cursor-pointer transition-all hover:scale-105 hover:shadow-md inline-flex items-center space-x-1.5" style="background:${bgColor};" data-concept="${c.name}">
            <span class="font-medium">${c.name}</span>
            <span class="${cls} font-bold">${sign}${c.change}%</span>
            <span class="text-gray-500 text-xs">${c.stockCount}只</span>
        </span>`;
    }).join('');

    container.querySelectorAll('.concept-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            const conceptName = tag.dataset.concept;
            const select = document.getElementById('concept-detail-select');
            select.value = conceptName;
            renderConceptStocks(conceptName);
            select.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

function renderConceptHeatmap(conceptData) {
    const container = document.getElementById('concept-heatmap');
    container.innerHTML = conceptData.map(c => {
        const intensity = Math.min(Math.abs(c.change) / 5, 1);
        let bg;
        if (c.change > 0) {
            bg = `rgba(239, 68, 68, ${0.15 + intensity * 0.55})`;
        } else if (c.change < 0) {
            bg = `rgba(34, 197, 94, ${0.15 + intensity * 0.55})`;
        } else {
            bg = 'rgba(107, 114, 128, 0.2)';
        }
        const cls = c.change > 0 ? 'text-up' : c.change < 0 ? 'text-down' : 'text-flat';
        return `<div class="heatmap-block" style="background:${bg}">
            <div class="text-xs font-medium mb-1 truncate">${c.name}</div>
            <div class="${cls} text-sm font-bold">${c.change > 0 ? '+' : ''}${c.change.toFixed(2)}%</div>
            <div class="text-xs text-gray-500 mt-0.5">${c.stockCount}只</div>
        </div>`;
    }).join('');
}

function initConceptDetailSelect(conceptData) {
    const select = document.getElementById('concept-detail-select');
    select.innerHTML = conceptData.map(c => `<option value="${c.name}">${c.name} (${c.stockCount}只)</option>`).join('');
    select.addEventListener('change', () => renderConceptStocks(select.value));
    if (conceptData.length > 0) renderConceptStocks(conceptData[0].name);
}

function renderConceptStocks(conceptName) {
    const stocks = getConceptStocks(conceptName);
    const tbody = document.getElementById('concept-stocks-tbody');
    if (stocks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8 text-gray-500">暂无成分股数据</td></tr>';
        return;
    }
    tbody.innerHTML = stocks.sort((a, b) => b.changePercent - a.changePercent).map(s => {
        const cls = s.changePercent > 0 ? 'text-up' : s.changePercent < 0 ? 'text-down' : 'text-flat';
        const sign = s.changePercent > 0 ? '+' : '';
        return `<tr class="stock-row" data-code="${s.code}">
            <td class="stock-td"><span class="font-mono text-blue-400">${s.code}</span></td>
            <td class="stock-td font-medium">${s.name}</td>
            <td class="stock-td text-right ${cls} font-semibold font-mono">${s.price.toFixed(2)}</td>
            <td class="stock-td text-right">
                <span class="px-2 py-0.5 rounded ${s.changePercent > 0 ? 'bg-up' : s.changePercent < 0 ? 'bg-down' : ''} ${cls} font-medium font-mono">${sign}${s.changePercent.toFixed(2)}%</span>
            </td>
            <td class="stock-td text-right hidden md:table-cell text-gray-300 font-mono">${s.volume.toFixed(2)}亿</td>
            <td class="stock-td text-right hidden lg:table-cell text-gray-300 font-mono">${formatMarketCap(s.marketCap)}</td>
            <td class="stock-td hidden lg:table-cell">
                <div class="flex flex-wrap gap-1">
                    ${(s.concepts || []).slice(0, 3).map(c => `<span class="badge ${c === conceptName ? 'badge-blue' : 'badge-purple'}">${c}</span>`).join('')}
                </div>
            </td>
        </tr>`;
    }).join('');

    // 绑定点击事件
    tbody.querySelectorAll('.stock-row').forEach(row => {
        row.addEventListener('click', () => openStockDetail(row.dataset.code));
    });
}

// ===== 导出 =====
function exportResults() {
    const stocks = state.filteredStocks;
    if (stocks.length === 0) return;

    let csv = '\uFEFF代码,名称,最新价,涨跌幅(%),成交额(亿),总市值(亿),PE,PB,ROE(%),股息率(%),营收增长(%),净利润增长(%)\n';
    stocks.forEach(s => {
        csv += `${s.code},${s.name},${s.price},${s.changePercent},${s.volume},${s.marketCap},${s.pe},${s.pb},${s.roe},${s.dividend},${s.revenueGrowth},${s.profitGrowth}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `选股结果_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', init);