/**
 * charts.js - 图表模块
 * 使用ECharts绘制K线图、涨跌分布、资金流向、行业分析等图表
 */

// ECharts 主题色
const COLORS = {
    up: '#ef4444',
    down: '#22c55e',
    blue: '#3b82f6',
    purple: '#a855f7',
    cyan: '#06b6d4',
    yellow: '#eab308',
    orange: '#f97316',
    grid: 'rgba(55, 65, 81, 0.3)',
    text: '#9ca3af',
    bg: '#111827',
};

// 通用图表配置
function baseOption() {
    return {
        backgroundColor: 'transparent',
        textStyle: { color: COLORS.text, fontFamily: 'system-ui, -apple-system, sans-serif' },
        grid: { left: '3%', right: '4%', bottom: '3%', top: '12%', containLabel: true },
    };
}

// 初始化K线图
export function initMarketChart(container, klineData) {
    const chart = echarts.init(container);
    const dates = klineData.map(d => d[0]);
    const ohlc = klineData.map(d => [d[1], d[2], d[3], d[4]]);
    const volumes = klineData.map(d => d[5]);

    // 计算MA
    function calcMA(data, period) {
        const result = [];
        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) { result.push('-'); continue; }
            let sum = 0;
            for (let j = 0; j < period; j++) sum += data[i - j][1]; // close
            result.push(+(sum / period).toFixed(2));
        }
        return result;
    }
    const ma5 = calcMA(ohlc, 5);
    const ma10 = calcMA(ohlc, 10);
    const ma20 = calcMA(ohlc, 20);

    const option = {
        ...baseOption(),
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross', crossStyle: { color: '#999' } },
            backgroundColor: 'rgba(17,24,39,0.95)',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 12 },
        },
        legend: {
            data: ['K线', 'MA5', 'MA10', 'MA20'],
            textStyle: { color: COLORS.text, fontSize: 11 },
            top: 0,
        },
        grid: [
            { left: '8%', right: '3%', top: '10%', height: '55%' },
            { left: '8%', right: '3%', top: '72%', height: '18%' },
        ],
        xAxis: [
            { type: 'category', data: dates, boundaryGap: true, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 }, gridIndex: 0 },
            { type: 'category', data: dates, boundaryGap: true, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { show: false }, gridIndex: 1 },
        ],
        yAxis: [
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 }, gridIndex: 0 },
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 }, gridIndex: 1 },
        ],
        dataZoom: [
            { type: 'inside', xAxisIndex: [0, 1], start: 70, end: 100 },
            { type: 'slider', xAxisIndex: [0, 1], start: 70, end: 100, height: 18, bottom: 5, borderColor: COLORS.grid, textStyle: { color: COLORS.text } },
        ],
        series: [
            {
                name: 'K线', type: 'candlestick', data: ohlc, xAxisIndex: 0, yAxisIndex: 0,
                itemStyle: { color: COLORS.up, color0: COLORS.down, borderColor: COLORS.up, borderColor0: COLORS.down },
            },
            { name: 'MA5', type: 'line', data: ma5, smooth: true, lineStyle: { width: 1 }, symbol: 'none', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: '#eab308' } },
            { name: 'MA10', type: 'line', data: ma10, smooth: true, lineStyle: { width: 1 }, symbol: 'none', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: '#3b82f6' } },
            { name: 'MA20', type: 'line', data: ma20, smooth: true, lineStyle: { width: 1 }, symbol: 'none', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: '#a855f7' } },
            {
                name: '成交量', type: 'bar', data: volumes.map((v, i) => ({
                    value: v,
                    itemStyle: { color: ohlc[i] && ohlc[i][1] >= ohlc[i][0] ? 'rgba(239,68,68,0.5)' : 'rgba(34,197,94,0.5)' }
                })),
                xAxisIndex: 1, yAxisIndex: 1,
            },
        ],
    };
    chart.setOption(option);
    return chart;
}

// 分时图
export function initMinuteChart(container, minuteData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const times = minuteData.map(d => d[0]);
    const prices = minuteData.map(d => d[1]);
    const vols = minuteData.map(d => d[2]);
    const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;

    const option = {
        ...baseOption(),
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(17,24,39,0.95)',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 12 },
        },
        grid: [
            { left: '8%', right: '3%', top: '8%', height: '55%' },
            { left: '8%', right: '3%', top: '70%', height: '20%' },
        ],
        xAxis: [
            { type: 'category', data: times, boundaryGap: false, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, interval: 30 }, gridIndex: 0 },
            { type: 'category', data: times, boundaryGap: false, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { show: false }, gridIndex: 1 },
        ],
        yAxis: [
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 }, gridIndex: 0 },
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 }, gridIndex: 1 },
        ],
        series: [
            {
                name: '价格', type: 'line', data: prices, symbol: 'none', lineStyle: { color: COLORS.blue, width: 1.5 },
                areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(59,130,246,0.3)' }, { offset: 1, color: 'rgba(59,130,246,0.02)' }]) },
                xAxisIndex: 0, yAxisIndex: 0,
                markLine: { silent: true, data: [{ yAxis: avgPrice, lineStyle: { color: '#eab308', type: 'dashed', width: 1 }, label: { formatter: '均价', color: '#eab308', fontSize: 10 } }] },
            },
            {
                name: '成交量', type: 'bar', data: vols.map(v => ({ value: v, itemStyle: { color: 'rgba(59,130,246,0.4)' } })),
                xAxisIndex: 1, yAxisIndex: 1,
            },
        ],
    };
    chart.setOption(option, true);
    return chart;
}

// 涨跌分布图
export function initDistributionChart(container, stocks) {
    const chart = echarts.init(container);
    const ranges = ['跌停', '-7~-5%', '-5~-3%', '-3~-1%', '-1~0%', '0~1%', '1~3%', '3~5%', '5~7%', '涨停'];
    const counts = new Array(10).fill(0);
    stocks.forEach(s => {
        const c = s.changePercent;
        if (c <= -9.5) counts[0]++;
        else if (c <= -5) counts[1]++;
        else if (c <= -3) counts[2]++;
        else if (c <= -1) counts[3]++;
        else if (c <= 0) counts[4]++;
        else if (c <= 1) counts[5]++;
        else if (c <= 3) counts[6]++;
        else if (c <= 5) counts[7]++;
        else if (c <= 7) counts[8]++;
        else counts[9]++;
    });

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '3%', bottom: '15%', top: '5%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 } },
        xAxis: { type: 'category', data: ranges, axisLabel: { color: COLORS.text, fontSize: 9, rotate: 30 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 } },
        series: [{
            type: 'bar', data: counts.map((v, i) => ({
                value: v,
                itemStyle: { color: i < 5 ? `rgba(34,197,94,${0.4 + (4 - i) * 0.12})` : `rgba(239,68,68,${0.4 + (i - 5) * 0.12})`, borderRadius: [3, 3, 0, 0] }
            })),
            barWidth: '60%',
        }],
    };
    chart.setOption(option);
    return chart;
}

// 资金流向图
export function initFundFlowChart(container) {
    const chart = echarts.init(container);
    const categories = ['超大单', '大单', '中单', '小单'];
    const inflow = [85.2, 125.6, 98.5, 156.8];
    const outflow = [-72.5, -108.3, -112.5, -168.2];

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '3%', bottom: '5%', top: '10%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 } },
        xAxis: { type: 'category', data: categories, axisLabel: { color: COLORS.text, fontSize: 11 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}亿' } },
        series: [
            { name: '流入', type: 'bar', stack: 'flow', data: inflow, itemStyle: { color: 'rgba(239,68,68,0.7)', borderRadius: [3, 3, 0, 0] }, barWidth: '40%' },
            { name: '流出', type: 'bar', stack: 'flow', data: outflow, itemStyle: { color: 'rgba(34,197,94,0.7)', borderRadius: [0, 0, 3, 3] }, barWidth: '40%' },
        ],
    };
    chart.setOption(option);
    return chart;
}

// 行业涨跌排行图
export function initIndustryRankChart(container, industryData) {
    const chart = echarts.init(container);
    const top15 = industryData.slice(0, 15);
    const names = top15.map(d => d.name).reverse();
    const changes = top15.map(d => d.change).reverse();

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '8%', bottom: '3%', top: '3%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 }, formatter: p => `${p[0].name}: ${p[0].value > 0 ? '+' : ''}${p[0].value}%` },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}%' } },
        yAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 11 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        series: [{
            type: 'bar', data: changes.map(v => ({
                value: v,
                itemStyle: { color: v >= 0 ? 'rgba(239,68,68,0.7)' : 'rgba(34,197,94,0.7)', borderRadius: v >= 0 ? [0, 4, 4, 0] : [4, 0, 0, 4] }
            })),
            barWidth: '55%',
            label: { show: true, position: 'right', formatter: p => `${p.value > 0 ? '+' : ''}${p.value}%`, color: COLORS.text, fontSize: 10 },
        }],
    };
    chart.setOption(option);
    return chart;
}

// 行业估值气泡图
export function initIndustryBubbleChart(container, industryData) {
    const chart = echarts.init(container);
    const data = industryData.map(d => [d.avgPe, d.avgPb, d.marketCap / 100, d.name, d.change]);

    const option = {
        ...baseOption(),
        grid: { left: '5%', right: '5%', bottom: '10%', top: '8%', containLabel: true },
        tooltip: {
            backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 },
            formatter: p => `<b>${p.data[3]}</b><br/>PE: ${p.data[0]}<br/>PB: ${p.data[1].toFixed(2)}<br/>涨跌: ${p.data[4] > 0 ? '+' : ''}${p.data[4]}%`
        },
        xAxis: { name: 'PE', nameTextStyle: { color: COLORS.text }, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 } },
        yAxis: { name: 'PB', nameTextStyle: { color: COLORS.text }, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 } },
        series: [{
            type: 'scatter',
            data: data,
            symbolSize: d => Math.max(d[2] / 3, 8),
            itemStyle: { color: p => p.data[4] >= 0 ? 'rgba(239,68,68,0.6)' : 'rgba(34,197,94,0.6)' },
            label: { show: true, formatter: p => p.data[3], position: 'top', color: COLORS.text, fontSize: 9 },
        }],
    };
    chart.setOption(option);
    return chart;
}

// 行业资金流入图
export function initIndustryFlowChart(container, industryData) {
    const chart = echarts.init(container);
    const top10 = [...industryData].sort((a, b) => b.flow - a.flow).slice(0, 10);
    const names = top10.map(d => d.name);
    const flows = top10.map(d => d.flow);

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '5%', bottom: '5%', top: '5%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 }, formatter: p => `${p[0].name}: ${p[0].value > 0 ? '+' : ''}${p[0].value}亿` },
        xAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 10, rotate: 20 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}亿' } },
        series: [{
            type: 'bar', data: flows.map(v => ({
                value: v,
                itemStyle: {
                    color: v >= 0
                        ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(239,68,68,0.8)' }, { offset: 1, color: 'rgba(239,68,68,0.2)' }])
                        : new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(34,197,94,0.2)' }, { offset: 1, color: 'rgba(34,197,94,0.8)' }]),
                    borderRadius: v >= 0 ? [4, 4, 0, 0] : [0, 0, 4, 4],
                }
            })),
            barWidth: '50%',
        }],
    };
    chart.setOption(option);
    return chart;
}

// 自选股对比走势图
export function initCompareChart(container, stockNames) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const days = 30;
    const series = stockNames.map((name, idx) => {
        const data = [];
        let base = 100;
        for (let i = 0; i < days; i++) {
            base += (Math.random() - 0.48) * 3;
            data.push(+base.toFixed(2));
        }
        const colors = [COLORS.blue, COLORS.purple, COLORS.cyan, COLORS.yellow, COLORS.orange, '#ec4899'];
        return { name, type: 'line', data, smooth: true, symbol: 'none', lineStyle: { width: 2, color: colors[idx % colors.length] }, itemStyle: { color: colors[idx % colors.length] } };
    });

    const dates = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        dates.push(`${d.getMonth() + 1}/${d.getDate()}`);
    }

    const option = {
        ...baseOption(),
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 } },
        legend: { data: stockNames, textStyle: { color: COLORS.text, fontSize: 11 }, top: 0 },
        grid: { left: '3%', right: '3%', bottom: '5%', top: '15%', containLabel: true },
        xAxis: { type: 'category', data: dates, boundaryGap: false, axisLabel: { color: COLORS.text, fontSize: 10 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10 }, name: '相对涨幅(%)', nameTextStyle: { color: COLORS.text, fontSize: 10 } },
        series,
    };
    chart.setOption(option, true);
    return chart;
}

// ===== 板块分析图表 =====

// 板块涨跌排行图
export function initSectorRankChart(container, sectorData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const names = sectorData.map(d => d.name).reverse();
    const changes = sectorData.map(d => d.change).reverse();

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '10%', bottom: '3%', top: '3%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 }, formatter: p => `${p[0].name}: ${p[0].value > 0 ? '+' : ''}${p[0].value}%` },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}%' } },
        yAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 12, fontWeight: 'bold' }, axisLine: { lineStyle: { color: COLORS.grid } } },
        series: [{
            type: 'bar', data: changes.map(v => ({
                value: v,
                itemStyle: {
                    color: v >= 0
                        ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: 'rgba(239,68,68,0.4)' }, { offset: 1, color: 'rgba(239,68,68,0.9)' }])
                        : new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: 'rgba(34,197,94,0.9)' }, { offset: 1, color: 'rgba(34,197,94,0.4)' }]),
                    borderRadius: v >= 0 ? [0, 6, 6, 0] : [6, 0, 0, 6]
                }
            })),
            barWidth: '55%',
            label: { show: true, position: 'right', formatter: p => `${p.value > 0 ? '+' : ''}${p.value}%`, color: COLORS.text, fontSize: 11, fontWeight: 'bold' },
        }],
    };
    chart.setOption(option, true);
    return chart;
}

// 板块资金流向图
export function initSectorFlowChart(container, sectorData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const sorted = [...sectorData].sort((a, b) => b.flow - a.flow);
    const names = sorted.map(d => d.name);
    const flows = sorted.map(d => d.flow);

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '5%', bottom: '15%', top: '5%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 }, formatter: p => `${p[0].name}: ${p[0].value > 0 ? '+' : ''}${p[0].value}亿` },
        xAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 11, rotate: 15 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}亿' } },
        series: [{
            type: 'bar', data: flows.map(v => ({
                value: v,
                itemStyle: {
                    color: v >= 0
                        ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(239,68,68,0.9)' }, { offset: 1, color: 'rgba(239,68,68,0.3)' }])
                        : new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(34,197,94,0.3)' }, { offset: 1, color: 'rgba(34,197,94,0.9)' }]),
                    borderRadius: v >= 0 ? [6, 6, 0, 0] : [0, 0, 6, 6],
                }
            })),
            barWidth: '50%',
        }],
    };
    chart.setOption(option, true);
    return chart;
}

// 板块市值占比饼图
export function initSectorPieChart(container, sectorData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const pieColors = ['#3b82f6', '#a855f7', '#ef4444', '#22c55e', '#eab308', '#06b6d4', '#f97316', '#ec4899'];
    const data = sectorData.map((d, i) => ({
        name: d.name,
        value: d.marketCap,
        itemStyle: { color: pieColors[i % pieColors.length] }
    }));

    const option = {
        ...baseOption(),
        tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 },
            formatter: p => `<b>${p.name}</b><br/>市值: ${p.value >= 10000 ? (p.value / 10000).toFixed(1) + '万亿' : p.value + '亿'}<br/>占比: ${p.percent}%`
        },
        legend: { orient: 'vertical', right: '5%', top: 'center', textStyle: { color: COLORS.text, fontSize: 11 } },
        series: [{
            type: 'pie',
            radius: ['40%', '70%'],
            center: ['40%', '50%'],
            avoidLabelOverlap: true,
            itemStyle: { borderRadius: 8, borderColor: '#111827', borderWidth: 2 },
            label: { show: false },
            emphasis: {
                label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#e5e7eb' },
                itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' }
            },
            data,
        }],
    };
    chart.setOption(option, true);
    return chart;
}

// 板块涨跌家数对比图
export function initSectorUpDownChart(container, sectorData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const names = sectorData.map(d => d.name);
    const upCounts = sectorData.map(d => d.upCount);
    const downCounts = sectorData.map(d => -d.downCount);

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '3%', bottom: '15%', top: '10%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 } },
        legend: { data: ['上涨', '下跌'], textStyle: { color: COLORS.text, fontSize: 11 }, top: 0 },
        xAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 10, rotate: 15 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: v => Math.abs(v) } },
        series: [
            { name: '上涨', type: 'bar', stack: 'total', data: upCounts, itemStyle: { color: 'rgba(239,68,68,0.7)', borderRadius: [4, 4, 0, 0] }, barWidth: '45%' },
            { name: '下跌', type: 'bar', stack: 'total', data: downCounts, itemStyle: { color: 'rgba(34,197,94,0.7)', borderRadius: [0, 0, 4, 4] }, barWidth: '45%' },
        ],
    };
    chart.setOption(option, true);
    return chart;
}

// ===== 概念分析图表 =====

// 概念涨跌排行图
export function initConceptRankChart(container, conceptData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const top15 = conceptData.slice(0, 15);
    const names = top15.map(d => d.name).reverse();
    const changes = top15.map(d => d.change).reverse();

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '10%', bottom: '3%', top: '3%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 }, formatter: p => `${p[0].name}: ${p[0].value > 0 ? '+' : ''}${p[0].value}%` },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}%' } },
        yAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 11 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        series: [{
            type: 'bar', data: changes.map(v => ({
                value: v,
                itemStyle: {
                    color: v >= 0
                        ? new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: 'rgba(239,68,68,0.4)' }, { offset: 1, color: 'rgba(239,68,68,0.9)' }])
                        : new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: 'rgba(34,197,94,0.9)' }, { offset: 1, color: 'rgba(34,197,94,0.4)' }]),
                    borderRadius: v >= 0 ? [0, 4, 4, 0] : [4, 0, 0, 4]
                }
            })),
            barWidth: '55%',
            label: { show: true, position: 'right', formatter: p => `${p.value > 0 ? '+' : ''}${p.value}%`, color: COLORS.text, fontSize: 10 },
        }],
    };
    chart.setOption(option, true);
    return chart;
}

// 概念资金流向图
export function initConceptFlowChart(container, conceptData) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    const top10 = [...conceptData].sort((a, b) => b.flow - a.flow).slice(0, 10);
    const names = top10.map(d => d.name);
    const flows = top10.map(d => d.flow);

    const option = {
        ...baseOption(),
        grid: { left: '3%', right: '5%', bottom: '15%', top: '5%', containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: 'rgba(17,24,39,0.95)', borderColor: '#374151', textStyle: { color: '#e5e7eb', fontSize: 11 }, formatter: p => `${p[0].name}: ${p[0].value > 0 ? '+' : ''}${p[0].value}亿` },
        xAxis: { type: 'category', data: names, axisLabel: { color: COLORS.text, fontSize: 10, rotate: 20 }, axisLine: { lineStyle: { color: COLORS.grid } } },
        yAxis: { type: 'value', splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 10, formatter: '{value}亿' } },
        series: [{
            type: 'bar', data: flows.map(v => ({
                value: v,
                itemStyle: {
                    color: v >= 0
                        ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(239,68,68,0.9)' }, { offset: 1, color: 'rgba(239,68,68,0.3)' }])
                        : new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(34,197,94,0.3)' }, { offset: 1, color: 'rgba(34,197,94,0.9)' }]),
                    borderRadius: v >= 0 ? [6, 6, 0, 0] : [0, 0, 6, 6],
                }
            })),
            barWidth: '50%',
        }],
    };
    chart.setOption(option, true);
    return chart;
}

// ===== 个股K线图（详情弹窗内使用） =====

/**
 * 初始化个股K线图
 * @param {HTMLElement} container - 图表容器
 * @param {Array} klineData - K线数据 [[date, open, close, low, high, volume], ...]
 * @param {string} stockName - 股票名称
 * @returns {object} ECharts实例
 */
export function initStockKlineChart(container, klineData, stockName = '') {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    if (!klineData || klineData.length === 0) {
        chart.setOption({ ...baseOption(), title: { text: '暂无K线数据', left: 'center', top: 'center', textStyle: { color: COLORS.text, fontSize: 14 } } }, true);
        return chart;
    }

    const dates = klineData.map(d => d[0]);
    const ohlc = klineData.map(d => [d[1], d[2], d[3], d[4]]);
    const volumes = klineData.map(d => d[5]);

    // 计算MA
    function calcMA(data, period) {
        const result = [];
        for (let i = 0; i < data.length; i++) {
            if (i < period - 1) { result.push('-'); continue; }
            let sum = 0;
            for (let j = 0; j < period; j++) sum += data[i - j][1]; // close
            result.push(+(sum / period).toFixed(2));
        }
        return result;
    }
    const ma5 = calcMA(ohlc, 5);
    const ma10 = calcMA(ohlc, 10);
    const ma20 = calcMA(ohlc, 20);

    // 计算MACD
    function calcEMA(data, period) {
        const ema = [];
        const k = 2 / (period + 1);
        for (let i = 0; i < data.length; i++) {
            const closePrice = data[i][1]; // close
            if (i === 0) {
                ema.push(closePrice);
            } else {
                ema.push(closePrice * k + ema[i - 1] * (1 - k));
            }
        }
        return ema;
    }
    const ema12 = calcEMA(ohlc, 12);
    const ema26 = calcEMA(ohlc, 26);
    const dif = ema12.map((v, i) => +(v - ema26[i]).toFixed(3));
    const dea = [];
    const macdK = 2 / 10;
    for (let i = 0; i < dif.length; i++) {
        if (i === 0) dea.push(dif[i]);
        else dea.push(+(dif[i] * macdK + dea[i - 1] * (1 - macdK)).toFixed(3));
    }
    const macdBar = dif.map((v, i) => +((v - dea[i]) * 2).toFixed(3));

    const option = {
        ...baseOption(),
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross', crossStyle: { color: '#999' } },
            backgroundColor: 'rgba(17,24,39,0.95)',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 11 },
            formatter: function (params) {
                if (!params || params.length === 0) return '';
                const idx = params[0].dataIndex;
                const d = klineData[idx];
                if (!d) return '';
                const changeVal = d[2] - d[1];
                const changePct = d[1] > 0 ? (changeVal / d[1] * 100).toFixed(2) : '0.00';
                const cls = changeVal >= 0 ? '#ef4444' : '#22c55e';
                return `<div style="font-size:12px;">
                    <div style="margin-bottom:4px;font-weight:bold;">${d[0]}</div>
                    <div>开盘: <span style="color:${cls}">${d[1]}</span></div>
                    <div>收盘: <span style="color:${cls}">${d[2]}</span></div>
                    <div>最低: <span style="color:#22c55e">${d[3]}</span></div>
                    <div>最高: <span style="color:#ef4444">${d[4]}</span></div>
                    <div>涨跌: <span style="color:${cls}">${changeVal >= 0 ? '+' : ''}${changeVal.toFixed(2)} (${changeVal >= 0 ? '+' : ''}${changePct}%)</span></div>
                    <div>成交量: ${d[5]}</div>
                </div>`;
            },
        },
        legend: {
            data: ['K线', 'MA5', 'MA10', 'MA20'],
            textStyle: { color: COLORS.text, fontSize: 10 },
            top: 0,
            left: 'center',
            itemWidth: 14,
            itemHeight: 8,
        },
        grid: [
            { left: '10%', right: '3%', top: '8%', height: '42%' },
            { left: '10%', right: '3%', top: '55%', height: '14%' },
            { left: '10%', right: '3%', top: '74%', height: '14%' },
        ],
        xAxis: [
            { type: 'category', data: dates, boundaryGap: true, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 0 },
            { type: 'category', data: dates, boundaryGap: true, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { show: false }, gridIndex: 1 },
            { type: 'category', data: dates, boundaryGap: true, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 2 },
        ],
        yAxis: [
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 0 },
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 1 },
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 2 },
        ],
        dataZoom: [
            { type: 'inside', xAxisIndex: [0, 1, 2], start: 60, end: 100 },
            { type: 'slider', xAxisIndex: [0, 1, 2], start: 60, end: 100, height: 16, bottom: 2, borderColor: COLORS.grid, textStyle: { color: COLORS.text, fontSize: 9 } },
        ],
        series: [
            {
                name: 'K线', type: 'candlestick', data: ohlc, xAxisIndex: 0, yAxisIndex: 0,
                itemStyle: { color: COLORS.up, color0: COLORS.down, borderColor: COLORS.up, borderColor0: COLORS.down },
            },
            { name: 'MA5', type: 'line', data: ma5, smooth: true, lineStyle: { width: 1 }, symbol: 'none', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: '#eab308' } },
            { name: 'MA10', type: 'line', data: ma10, smooth: true, lineStyle: { width: 1 }, symbol: 'none', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: '#3b82f6' } },
            { name: 'MA20', type: 'line', data: ma20, smooth: true, lineStyle: { width: 1 }, symbol: 'none', xAxisIndex: 0, yAxisIndex: 0, itemStyle: { color: '#a855f7' } },
            {
                name: '成交量', type: 'bar', data: volumes.map((v, i) => ({
                    value: v,
                    itemStyle: { color: ohlc[i] && ohlc[i][1] >= ohlc[i][0] ? 'rgba(239,68,68,0.5)' : 'rgba(34,197,94,0.5)' }
                })),
                xAxisIndex: 1, yAxisIndex: 1,
            },
            // MACD柱状图
            {
                name: 'MACD', type: 'bar', data: macdBar.map(v => ({
                    value: v,
                    itemStyle: { color: v >= 0 ? 'rgba(239,68,68,0.6)' : 'rgba(34,197,94,0.6)' }
                })),
                xAxisIndex: 2, yAxisIndex: 2, barWidth: '60%',
            },
            // DIF线
            { name: 'DIF', type: 'line', data: dif, smooth: true, lineStyle: { width: 1, color: '#eab308' }, symbol: 'none', xAxisIndex: 2, yAxisIndex: 2 },
            // DEA线
            { name: 'DEA', type: 'line', data: dea, smooth: true, lineStyle: { width: 1, color: '#a855f7' }, symbol: 'none', xAxisIndex: 2, yAxisIndex: 2 },
        ],
    };
    chart.setOption(option, true);
    return chart;
}

/**
 * 初始化个股分时图
 * @param {HTMLElement} container - 图表容器
 * @param {Array} minuteData - 分时数据 [[time, price, volume], ...]
 * @param {number} prevClose - 昨收价
 * @returns {object} ECharts实例
 */
export function initStockMinuteChart(container, minuteData, prevClose = 0) {
    const chart = echarts.getInstanceByDom(container) || echarts.init(container);
    if (!minuteData || minuteData.length === 0) {
        chart.setOption({ ...baseOption(), title: { text: '暂无分时数据', left: 'center', top: 'center', textStyle: { color: COLORS.text, fontSize: 14 } } }, true);
        return chart;
    }

    const times = minuteData.map(d => d[0]);
    const prices = minuteData.map(d => d[1]);
    const vols = minuteData.map(d => d[2]);
    const avgPrices = [];
    let totalAmount = 0, totalVol = 0;
    prices.forEach((p, i) => {
        totalAmount += p * vols[i];
        totalVol += vols[i];
        avgPrices.push(totalVol > 0 ? +(totalAmount / totalVol).toFixed(2) : p);
    });

    const option = {
        ...baseOption(),
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(17,24,39,0.95)',
            borderColor: '#374151',
            textStyle: { color: '#e5e7eb', fontSize: 11 },
            formatter: function (params) {
                if (!params || params.length === 0) return '';
                const idx = params[0].dataIndex;
                const p = prices[idx];
                const changeVal = p - prevClose;
                const changePct = prevClose > 0 ? (changeVal / prevClose * 100).toFixed(2) : '0.00';
                const cls = changeVal >= 0 ? '#ef4444' : '#22c55e';
                return `<div style="font-size:12px;">
                    <div style="margin-bottom:4px;font-weight:bold;">${times[idx]}</div>
                    <div>价格: <span style="color:${cls}">${p}</span></div>
                    <div>均价: ${avgPrices[idx]}</div>
                    <div>涨跌: <span style="color:${cls}">${changeVal >= 0 ? '+' : ''}${changeVal.toFixed(2)} (${changeVal >= 0 ? '+' : ''}${changePct}%)</span></div>
                    <div>成交量: ${vols[idx]}</div>
                </div>`;
            },
        },
        grid: [
            { left: '10%', right: '3%', top: '6%', height: '55%' },
            { left: '10%', right: '3%', top: '68%', height: '22%' },
        ],
        xAxis: [
            { type: 'category', data: times, boundaryGap: false, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9, interval: 30 }, gridIndex: 0 },
            { type: 'category', data: times, boundaryGap: false, axisLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { show: false }, gridIndex: 1 },
        ],
        yAxis: [
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 0 },
            { scale: true, splitLine: { lineStyle: { color: COLORS.grid } }, axisLabel: { color: COLORS.text, fontSize: 9 }, gridIndex: 1 },
        ],
        series: [
            {
                name: '价格', type: 'line', data: prices, symbol: 'none', lineStyle: { color: COLORS.blue, width: 1.5 },
                areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(59,130,246,0.3)' }, { offset: 1, color: 'rgba(59,130,246,0.02)' }]) },
                xAxisIndex: 0, yAxisIndex: 0,
                markLine: {
                    silent: true,
                    data: prevClose > 0 ? [{ yAxis: prevClose, lineStyle: { color: '#eab308', type: 'dashed', width: 1 }, label: { formatter: '昨收 ' + prevClose, color: '#eab308', fontSize: 9 } }] : [],
                },
            },
            {
                name: '均价', type: 'line', data: avgPrices, symbol: 'none', lineStyle: { color: '#f97316', width: 1, type: 'dashed' },
                xAxisIndex: 0, yAxisIndex: 0,
            },
            {
                name: '成交量', type: 'bar', data: vols.map((v, i) => ({
                    value: v,
                    itemStyle: { color: prices[i] >= (i > 0 ? prices[i - 1] : prevClose) ? 'rgba(239,68,68,0.4)' : 'rgba(34,197,94,0.4)' }
                })),
                xAxisIndex: 1, yAxisIndex: 1,
            },
        ],
    };
    chart.setOption(option, true);
    return chart;
}

// 响应式处理
export function resizeAllCharts() {
    const containers = ['market-chart', 'distribution-chart', 'fund-flow-chart', 'industry-rank-chart', 'industry-bubble-chart', 'industry-flow-chart', 'compare-chart',
        'sector-rank-chart', 'sector-flow-chart', 'sector-pie-chart', 'sector-updown-chart', 'concept-rank-chart', 'concept-flow-chart', 'detail-kline-chart'];
    containers.forEach(id => {
        const dom = document.getElementById(id);
        if (dom) {
            const instance = echarts.getInstanceByDom(dom);
            if (instance) instance.resize();
        }
    });
}
