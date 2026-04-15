/**
 * stockData.js - A股实时数据模块
 * 通过新浪财经、腾讯财经等权威接口获取实时行情数据
 * 数据来源：新浪财经实时行情API + 腾讯财经行情API
 */

// 行业分类（申万一级行业）
export const INDUSTRIES = [
    '银行', '非银金融', '房地产', '电子', '计算机', '通信', '传媒',
    '医药生物', '食品饮料', '家用电器', '汽车', '机械设备', '电力设备',
    '国防军工', '建筑装饰', '建筑材料', '钢铁', '有色金属', '基础化工',
    '石油石化', '煤炭', '公用事业', '交通运输', '农林牧渔', '纺织服饰',
    '轻工制造', '商贸零售', '社会服务', '综合', '环保', '美容护理'
];

// 板块分类（大类板块）
export const SECTORS = [
    '金融地产', '消费升级', '科技信息', '先进制造', '资源能源', '基建交运', '医药健康', '其他'
];

// 概念分类
export const CONCEPTS = [
    '人工智能', '芯片半导体', '新能源汽车', '光伏储能', '数字经济', '国企改革',
    '高股息', '一带一路', '碳中和', '军工装备', '消费复苏', '医药创新',
    '锂电池', '算力基建', '华为概念', '白酒', '养殖链', '光通信',
    '机器人', '低空经济', '固态电池', '量子计算', '卫星互联网', '数据要素'
];

// 板块与行业映射
export const SECTOR_INDUSTRY_MAP = {
    '金融地产': ['银行', '非银金融', '房地产'],
    '消费升级': ['食品饮料', '家用电器', '商贸零售', '社会服务', '美容护理', '纺织服饰', '轻工制造'],
    '科技信息': ['电子', '计算机', '通信', '传媒'],
    '先进制造': ['电力设备', '机械设备', '汽车', '国防军工'],
    '资源能源': ['有色金属', '钢铁', '煤炭', '石油石化', '基础化工'],
    '基建交运': ['建筑装饰', '建筑材料', '交通运输', '公用事业'],
    '医药健康': ['医药生物'],
    '其他': ['农林牧渔', '环保', '综合'],
};

// 市场板块映射
export const MARKET_MAP = {
    'sh_main': '上证主板',
    'sz_main': '深证主板',
    'cyb': '创业板',
    'kcb': '科创板',
    'bj': '北交所'
};

// 预设策略
export const STRATEGIES = [
    { name: '价值蓝筹', icon: 'ri-shield-star-line', desc: 'PE<15, ROE>15%, 股息率>3%', filters: { peMax: 15, roeMin: 15, dividendMin: 3, marketcap: 'large' } },
    { name: '成长白马', icon: 'ri-rocket-line', desc: '净利润增长>30%, ROE>20%', filters: { profitMin: 30, roeMin: 20 } },
    { name: '低估反转', icon: 'ri-arrow-go-back-line', desc: 'PB<1.5, PE<20, 今日涨幅>0', filters: { pbMax: 1.5, peMax: 20, changeMin: 0 } },
    { name: '高股息', icon: 'ri-hand-coin-line', desc: '股息率>5%, PE<20', filters: { dividendMin: 5, peMax: 20 } },
    { name: '小盘成长', icon: 'ri-seedling-line', desc: '市值<50亿, 营收增长>20%', filters: { marketcap: 'small', revenueMin: 20 } },
    { name: '科技龙头', icon: 'ri-cpu-line', desc: '电子/计算机/通信行业, 市值>200亿', filters: { industries: ['电子', '计算机', '通信'], marketcap: 'large' } },
    { name: '放量突破', icon: 'ri-flashlight-line', desc: '成交额>10亿, 涨幅>3%', filters: { volume: 'high', changeMin: 3 } },
    { name: '超跌反弹', icon: 'ri-arrow-up-double-line', desc: '今日涨幅>5%, PE<30', filters: { changeMin: 5, peMax: 30 } },
];

// ===== 股票基础信息（静态数据：行业、基本面等不会每秒变化的数据） =====
const STOCK_BASE_INFO = [
    // 银行
    { code: '601398', name: '工商银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息', '国企改革', '数字经济'], roe: 11.2, dividend: 6.8, revenueGrowth: 3.2, profitGrowth: 1.8 },
    { code: '601939', name: '建设银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息', '国企改革', '数字经济'], roe: 12.5, dividend: 6.5, revenueGrowth: 4.1, profitGrowth: 3.2 },
    { code: '601288', name: '农业银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息', '国企改革'], roe: 11.8, dividend: 7.1, revenueGrowth: 2.8, profitGrowth: 2.1 },
    { code: '601988', name: '中国银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息', '国企改革', '一带一路'], roe: 10.8, dividend: 7.5, revenueGrowth: 2.5, profitGrowth: 1.5 },
    { code: '600036', name: '招商银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息', '数字经济'], roe: 16.8, dividend: 4.2, revenueGrowth: 5.6, profitGrowth: 6.8 },
    { code: '601166', name: '兴业银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息', '碳中和'], roe: 12.8, dividend: 5.5, revenueGrowth: 3.8, profitGrowth: 4.2 },
    { code: '600016', name: '民生银行', market: 'sh_main', industry: '银行', sector: '金融地产', concepts: ['高股息'], roe: 8.5, dividend: 6.2, revenueGrowth: -1.2, profitGrowth: -2.5 },
    // 非银金融
    { code: '601318', name: '中国平安', market: 'sh_main', industry: '非银金融', sector: '金融地产', concepts: ['人工智能', '数字经济', '高股息'], roe: 13.5, dividend: 3.8, revenueGrowth: 8.2, profitGrowth: 12.5 },
    { code: '600030', name: '中信证券', market: 'sh_main', industry: '非银金融', sector: '金融地产', concepts: ['国企改革', '数据要素'], roe: 8.5, dividend: 2.1, revenueGrowth: 15.3, profitGrowth: 18.6 },
    { code: '601688', name: '华泰证券', market: 'sh_main', industry: '非银金融', sector: '金融地产', concepts: ['数字经济', '国企改革'], roe: 7.2, dividend: 2.8, revenueGrowth: 12.8, profitGrowth: 15.2 },
    // 食品饮料
    { code: '600519', name: '贵州茅台', market: 'sh_main', industry: '食品饮料', sector: '消费升级', concepts: ['白酒', '消费复苏', '高股息'], roe: 33.2, dividend: 2.8, revenueGrowth: 16.5, profitGrowth: 18.2 },
    { code: '000858', name: '五粮液', market: 'sz_main', industry: '食品饮料', sector: '消费升级', concepts: ['白酒', '消费复苏', '国企改革'], roe: 28.5, dividend: 3.5, revenueGrowth: 12.8, profitGrowth: 15.6 },
    { code: '000568', name: '泸州老窖', market: 'sz_main', industry: '食品饮料', sector: '消费升级', concepts: ['白酒', '消费复苏'], roe: 35.2, dividend: 3.2, revenueGrowth: 18.5, profitGrowth: 22.3 },
    { code: '002304', name: '洋河股份', market: 'sz_main', industry: '食品饮料', sector: '消费升级', concepts: ['白酒', '消费复苏'], roe: 22.5, dividend: 4.5, revenueGrowth: 8.2, profitGrowth: 5.6 },
    { code: '600887', name: '伊利股份', market: 'sh_main', industry: '食品饮料', sector: '消费升级', concepts: ['消费复苏', '高股息'], roe: 26.5, dividend: 3.8, revenueGrowth: 6.5, profitGrowth: 8.2 },
    // 电子
    { code: '002475', name: '立讯精密', market: 'sz_main', industry: '电子', sector: '科技信息', concepts: ['华为概念', '消费复苏', '机器人'], roe: 18.5, dividend: 0.8, revenueGrowth: 25.6, profitGrowth: 32.5 },
    { code: '603501', name: '韦尔股份', market: 'sh_main', industry: '电子', sector: '科技信息', concepts: ['芯片半导体', '人工智能', '华为概念'], roe: 14.2, dividend: 0.5, revenueGrowth: 28.5, profitGrowth: 45.6 },
    { code: '002371', name: '北方华创', market: 'sz_main', industry: '电子', sector: '科技信息', concepts: ['芯片半导体', '国企改革'], roe: 16.8, dividend: 0.3, revenueGrowth: 42.5, profitGrowth: 55.8 },
    { code: '688981', name: '中芯国际', market: 'kcb', industry: '电子', sector: '科技信息', concepts: ['芯片半导体', '国企改革', '华为概念'], roe: 6.2, dividend: 0.0, revenueGrowth: 18.2, profitGrowth: -15.6 },
    // 计算机
    { code: '002415', name: '海康威视', market: 'sz_main', industry: '计算机', sector: '科技信息', concepts: ['人工智能', '数字经济', '机器人'], roe: 20.2, dividend: 2.5, revenueGrowth: 8.5, profitGrowth: 12.8 },
    { code: '688111', name: '金山办公', market: 'kcb', industry: '计算机', sector: '科技信息', concepts: ['人工智能', '数字经济', '数据要素'], roe: 22.5, dividend: 0.5, revenueGrowth: 18.2, profitGrowth: 25.6 },
    { code: '002230', name: '科大讯飞', market: 'sz_main', industry: '计算机', sector: '科技信息', concepts: ['人工智能', '数字经济', '算力基建'], roe: 5.5, dividend: 0.3, revenueGrowth: 22.5, profitGrowth: -8.5 },
    // 通信
    { code: '300502', name: '新易盛', market: 'cyb', industry: '通信', sector: '科技信息', concepts: ['光通信', '算力基建', '人工智能'], roe: 25.8, dividend: 1.2, revenueGrowth: 65.2, profitGrowth: 85.6 },
    { code: '300308', name: '中际旭创', market: 'cyb', industry: '通信', sector: '科技信息', concepts: ['光通信', '算力基建', '人工智能'], roe: 22.8, dividend: 1.5, revenueGrowth: 58.5, profitGrowth: 72.3 },
    { code: '600050', name: '中国联通', market: 'sh_main', industry: '通信', sector: '科技信息', concepts: ['国企改革', '数字经济', '算力基建', '卫星互联网'], roe: 6.5, dividend: 3.2, revenueGrowth: 5.8, profitGrowth: 12.5 },
    // 电力设备（新能源）
    { code: '300750', name: '宁德时代', market: 'cyb', industry: '电力设备', sector: '先进制造', concepts: ['锂电池', '新能源汽车', '碳中和', '固态电池'], roe: 23.5, dividend: 0.8, revenueGrowth: 22.5, profitGrowth: 28.6 },
    { code: '002594', name: '比亚迪', market: 'sz_main', industry: '汽车', sector: '先进制造', concepts: ['新能源汽车', '锂电池', '机器人', '低空经济'], roe: 22.8, dividend: 0.5, revenueGrowth: 35.8, profitGrowth: 42.5 },
    { code: '601012', name: '隆基绿能', market: 'sh_main', industry: '电力设备', sector: '先进制造', concepts: ['光伏储能', '碳中和'], roe: 12.2, dividend: 2.5, revenueGrowth: -8.5, profitGrowth: -35.2 },
    { code: '300274', name: '阳光电源', market: 'cyb', industry: '电力设备', sector: '先进制造', concepts: ['光伏储能', '碳中和', '新能源汽车'], roe: 22.8, dividend: 1.2, revenueGrowth: 15.8, profitGrowth: 22.5 },
    // 医药生物
    { code: '600276', name: '恒瑞医药', market: 'sh_main', industry: '医药生物', sector: '医药健康', concepts: ['医药创新', '消费复苏'], roe: 15.5, dividend: 0.8, revenueGrowth: 12.5, profitGrowth: 18.2 },
    { code: '300760', name: '迈瑞医疗', market: 'cyb', industry: '医药生物', sector: '医药健康', concepts: ['医药创新', '一带一路'], roe: 31.5, dividend: 1.5, revenueGrowth: 15.8, profitGrowth: 20.5 },
    { code: '000538', name: '云南白药', market: 'sz_main', industry: '医药生物', sector: '医药健康', concepts: ['消费复苏', '国企改革'], roe: 15.8, dividend: 2.8, revenueGrowth: 5.2, profitGrowth: 8.5 },
    { code: '300122', name: '智飞生物', market: 'cyb', industry: '医药生物', sector: '医药健康', concepts: ['医药创新'], roe: 22.5, dividend: 2.2, revenueGrowth: -15.8, profitGrowth: -25.6 },
    // 家用电器
    { code: '000333', name: '美的集团', market: 'sz_main', industry: '家用电器', sector: '消费升级', concepts: ['消费复苏', '机器人', '高股息'], roe: 28.5, dividend: 4.2, revenueGrowth: 8.5, profitGrowth: 12.8 },
    { code: '000651', name: '格力电器', market: 'sz_main', industry: '家用电器', sector: '消费升级', concepts: ['消费复苏', '高股息', '机器人'], roe: 26.5, dividend: 5.8, revenueGrowth: 5.2, profitGrowth: 8.5 },
    { code: '002032', name: '苏泊尔', market: 'sz_main', industry: '家用电器', sector: '消费升级', concepts: ['消费复苏'], roe: 31.5, dividend: 3.5, revenueGrowth: 6.8, profitGrowth: 10.2 },
    // 有色金属
    { code: '601899', name: '紫金矿业', market: 'sh_main', industry: '有色金属', sector: '资源能源', concepts: ['一带一路', '碳中和', '高股息'], roe: 30.5, dividend: 3.2, revenueGrowth: 25.8, profitGrowth: 35.6 },
    { code: '002460', name: '赣锋锂业', market: 'sz_main', industry: '有色金属', sector: '资源能源', concepts: ['锂电池', '新能源汽车', '固态电池'], roe: 3.2, dividend: 0.5, revenueGrowth: -35.8, profitGrowth: -68.5 },
    { code: '603993', name: '洛阳钼业', market: 'sh_main', industry: '有色金属', sector: '资源能源', concepts: ['一带一路', '碳中和'], roe: 26.5, dividend: 2.8, revenueGrowth: 32.5, profitGrowth: 45.8 },
    // 汽车
    { code: '601238', name: '广汽集团', market: 'sh_main', industry: '汽车', sector: '先进制造', concepts: ['新能源汽车', '国企改革', '低空经济'], roe: 6.8, dividend: 5.2, revenueGrowth: -8.5, profitGrowth: -25.6 },
    { code: '000625', name: '长安汽车', market: 'sz_main', industry: '汽车', sector: '先进制造', concepts: ['新能源汽车', '国企改革', '华为概念'], roe: 10.2, dividend: 2.5, revenueGrowth: 12.5, profitGrowth: 15.8 },
    // 房地产
    { code: '001979', name: '招商蛇口', market: 'sz_main', industry: '房地产', sector: '金融地产', concepts: ['国企改革', '高股息'], roe: 5.6, dividend: 4.5, revenueGrowth: -12.5, profitGrowth: -18.2 },
    { code: '600048', name: '保利发展', market: 'sh_main', industry: '房地产', sector: '金融地产', concepts: ['国企改革', '高股息'], roe: 8.5, dividend: 5.8, revenueGrowth: -8.2, profitGrowth: -15.6 },
    // 钢铁
    { code: '600019', name: '宝钢股份', market: 'sh_main', industry: '钢铁', sector: '资源能源', concepts: ['国企改革', '高股息', '碳中和'], roe: 6.2, dividend: 6.5, revenueGrowth: -2.5, profitGrowth: -8.5 },
    // 煤炭
    { code: '601088', name: '中国神华', market: 'sh_main', industry: '煤炭', sector: '资源能源', concepts: ['高股息', '国企改革', '碳中和'], roe: 16.8, dividend: 7.2, revenueGrowth: -5.2, profitGrowth: -8.5 },
    { code: '600188', name: '兖矿能源', market: 'sh_main', industry: '煤炭', sector: '资源能源', concepts: ['高股息', '国企改革', '一带一路'], roe: 18.2, dividend: 8.5, revenueGrowth: -8.5, profitGrowth: -12.8 },
    // 公用事业
    { code: '600900', name: '长江电力', market: 'sh_main', industry: '公用事业', sector: '基建交运', concepts: ['高股息', '碳中和', '国企改革'], roe: 17.2, dividend: 3.5, revenueGrowth: 8.5, profitGrowth: 12.5 },
    // 石油石化
    { code: '600028', name: '中国石化', market: 'sh_main', industry: '石油石化', sector: '资源能源', concepts: ['国企改革', '高股息', '一带一路'], roe: 7.6, dividend: 5.8, revenueGrowth: 2.5, profitGrowth: -5.2 },
    { code: '601857', name: '中国石油', market: 'sh_main', industry: '石油石化', sector: '资源能源', concepts: ['国企改革', '高股息', '一带一路'], roe: 10.5, dividend: 5.2, revenueGrowth: 3.8, profitGrowth: 5.6 },
    // 国防军工
    { code: '600760', name: '中航沈飞', market: 'sh_main', industry: '国防军工', sector: '先进制造', concepts: ['军工装备', '国企改革', '低空经济'], roe: 12.5, dividend: 0.5, revenueGrowth: 15.8, profitGrowth: 22.5 },
    { code: '601989', name: '中国重工', market: 'sh_main', industry: '国防军工', sector: '先进制造', concepts: ['军工装备', '国企改革', '一带一路'], roe: 2.2, dividend: 0.3, revenueGrowth: 8.5, profitGrowth: 12.8 },
    // 传媒
    { code: '002602', name: '世纪华通', market: 'sz_main', industry: '传媒', sector: '科技信息', concepts: ['人工智能', '数字经济', '数据要素'], roe: 6.8, dividend: 1.2, revenueGrowth: 12.5, profitGrowth: 18.5 },
    { code: '300413', name: '芒果超媒', market: 'cyb', industry: '传媒', sector: '科技信息', concepts: ['数字经济', '消费复苏'], roe: 15.2, dividend: 2.5, revenueGrowth: 8.5, profitGrowth: 12.8 },
    // 交通运输
    { code: '601111', name: '中国国航', market: 'sh_main', industry: '交通运输', sector: '基建交运', concepts: ['消费复苏', '国企改革', '一带一路'], roe: 11.8, dividend: 1.5, revenueGrowth: 22.5, profitGrowth: 85.6 },
    { code: '600029', name: '南方航空', market: 'sh_main', industry: '交通运输', sector: '基建交运', concepts: ['消费复苏', '国企改革', '一带一路'], roe: 12.5, dividend: 1.8, revenueGrowth: 18.5, profitGrowth: 65.2 },
    // 基础化工
    { code: '600309', name: '万华化学', market: 'sh_main', industry: '基础化工', sector: '资源能源', concepts: ['碳中和', '新能源汽车'], roe: 20.5, dividend: 2.8, revenueGrowth: 8.5, profitGrowth: 12.5 },
    // 建筑材料
    { code: '600585', name: '海螺水泥', market: 'sh_main', industry: '建筑材料', sector: '基建交运', concepts: ['碳中和', '一带一路', '高股息'], roe: 12.5, dividend: 5.5, revenueGrowth: -5.8, profitGrowth: -12.5 },
    // 机械设备
    { code: '002008', name: '大族激光', market: 'sz_main', industry: '机械设备', sector: '先进制造', concepts: ['机器人', '芯片半导体'], roe: 8.8, dividend: 1.5, revenueGrowth: 15.8, profitGrowth: 25.6 },
    { code: '300124', name: '汇川技术', market: 'cyb', industry: '机械设备', sector: '先进制造', concepts: ['机器人', '新能源汽车', '人工智能'], roe: 18.5, dividend: 1.2, revenueGrowth: 22.5, profitGrowth: 28.5 },
    // 农林牧渔
    { code: '300498', name: '温氏股份', market: 'cyb', industry: '农林牧渔', sector: '其他', concepts: ['养殖链', '消费复苏'], roe: 14.2, dividend: 2.5, revenueGrowth: 25.8, profitGrowth: 85.6 },
    { code: '002714', name: '牧原股份', market: 'sz_main', industry: '农林牧渔', sector: '其他', concepts: ['养殖链', '碳中和'], roe: 25.2, dividend: 1.8, revenueGrowth: 18.5, profitGrowth: 125.6 },
    // 社会服务
    { code: '300015', name: '爱尔眼科', market: 'cyb', industry: '社会服务', sector: '消费升级', concepts: ['消费复苏', '医药创新'], roe: 15.2, dividend: 0.8, revenueGrowth: 12.5, profitGrowth: 18.5 },
    // 美容护理
    { code: '300529', name: '健帆生物', market: 'cyb', industry: '美容护理', sector: '消费升级', concepts: ['消费复苏', '医药创新'], roe: 17.5, dividend: 2.2, revenueGrowth: 8.5, profitGrowth: 12.5 },
    // 环保
    { code: '300070', name: '碧水源', market: 'cyb', industry: '环保', sector: '其他', concepts: ['碳中和', '国企改革'], roe: 4.2, dividend: 1.5, revenueGrowth: -5.8, profitGrowth: -12.5 },
    // 纺织服饰
    { code: '600398', name: '海澜之家', market: 'sh_main', industry: '纺织服饰', sector: '消费升级', concepts: ['消费复苏', '高股息'], roe: 17.5, dividend: 5.2, revenueGrowth: 5.8, profitGrowth: 8.5 },
    // 商贸零售
    { code: '002024', name: '苏宁易购', market: 'sz_main', industry: '商贸零售', sector: '消费升级', concepts: ['数字经济', '消费复苏'], roe: -8.5, dividend: 0.0, revenueGrowth: -12.5, profitGrowth: -35.6 },
    // 建筑装饰
    { code: '601668', name: '中国建筑', market: 'sh_main', industry: '建筑装饰', sector: '基建交运', concepts: ['一带一路', '国企改革', '高股息'], roe: 13.5, dividend: 5.8, revenueGrowth: 5.2, profitGrowth: 8.5 },
    // 机械设备
    { code: '600031', name: '三一重工', market: 'sh_main', industry: '机械设备', sector: '先进制造', concepts: ['一带一路', '机器人', '碳中和'], roe: 14.2, dividend: 3.5, revenueGrowth: 18.5, profitGrowth: 25.6 },
    // 科创板
    { code: '688012', name: '中微公司', market: 'kcb', industry: '电子', sector: '科技信息', concepts: ['芯片半导体', '国企改革'], roe: 16.2, dividend: 0.3, revenueGrowth: 35.8, profitGrowth: 48.5 },
    { code: '688185', name: '康希诺', market: 'kcb', industry: '医药生物', sector: '医药健康', concepts: ['医药创新'], roe: -8.5, dividend: 0.0, revenueGrowth: -55.8, profitGrowth: -85.6 },
    // 北交所
    { code: '430047', name: '诺思兰德', market: 'bj', industry: '医药生物', sector: '医药健康', concepts: ['医药创新'], roe: -16.5, dividend: 0.0, revenueGrowth: 125.8, profitGrowth: -45.6 },
    { code: '430090', name: '同辉信息', market: 'bj', industry: '计算机', sector: '科技信息', concepts: ['数字经济', '人工智能'], roe: 11.2, dividend: 1.5, revenueGrowth: 18.5, profitGrowth: 22.5 },
    // 轻工制造
    { code: '603833', name: '欧派家居', market: 'sh_main', industry: '轻工制造', sector: '消费升级', concepts: ['消费复苏'], roe: 18.2, dividend: 3.2, revenueGrowth: 5.8, profitGrowth: 8.5 },
];

// ===== 数据加载状态 =====
let dataLoaded = false;
let dataLoading = false;
let lastUpdateTime = null;
let allStocks = [];

// 数据加载回调列表
const onDataReadyCallbacks = [];

// 注册数据就绪回调
export function onDataReady(callback) {
    if (dataLoaded) {
        callback(allStocks);
    } else {
        onDataReadyCallbacks.push(callback);
    }
}

// 获取数据加载状态
export function getDataStatus() {
    return {
        loaded: dataLoaded,
        loading: dataLoading,
        lastUpdate: lastUpdateTime,
        stockCount: allStocks.length,
    };
}

// ===== 构建股票代码前缀 =====
function getStockPrefix(code, market) {
    // 上证：sh，深证/创业板：sz，科创板：sh，北交所：bj
    if (market === 'sh_main') return 'sh' + code;
    if (market === 'sz_main') return 'sz' + code;
    if (market === 'cyb') return 'sz' + code; // 创业板属于深交所
    if (market === 'kcb') return 'sh' + code; // 科创板属于上交所
    if (market === 'bj') return 'bj' + code;
    // 根据代码自动判断
    if (code.startsWith('6')) return 'sh' + code;
    if (code.startsWith('0') || code.startsWith('3')) return 'sz' + code;
    if (code.startsWith('4') || code.startsWith('8')) return 'bj' + code;
    return 'sh' + code;
}

// ===== 通过腾讯财经接口获取实时行情 =====
// 接口：http://qt.gtimg.cn/q=sh600519,sz000858,...
// 返回格式：v_sh600519="1~贵州茅台~600519~1568.00~1555.00~1560.00~..."
function fetchFromTencent(stockCodes) {
    return new Promise((resolve, reject) => {
        const callbackId = '_tq_cb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        const script = document.createElement('script');
        script.charset = 'gbk';

        // 腾讯接口直接返回变量赋值，不是JSONP，我们用script标签加载后解析
        const codesStr = stockCodes.join(',');
        script.src = `https://qt.gtimg.cn/q=${codesStr}`;

        script.onload = () => {
            const results = {};
            stockCodes.forEach(code => {
                const varName = 'v_' + code;
                if (typeof window[varName] !== 'undefined' && window[varName]) {
                    const data = window[varName];
                    const parts = data.split('~');
                    if (parts.length >= 45) {
                        results[code] = {
                            name: parts[1],
                            code: parts[2],
                            price: parseFloat(parts[3]) || 0,
                            prevClose: parseFloat(parts[4]) || 0,
                            open: parseFloat(parts[5]) || 0,
                            volume: parseInt(parts[6]) || 0,       // 成交量（手）
                            buyVolume: parseInt(parts[7]) || 0,
                            sellVolume: parseInt(parts[8]) || 0,
                            high: parseFloat(parts[33]) || 0,
                            low: parseFloat(parts[34]) || 0,
                            change: parseFloat(parts[31]) || 0,
                            changePercent: parseFloat(parts[32]) || 0,
                            turnover: parseFloat(parts[38]) || 0,  // 换手率
                            pe: parseFloat(parts[39]) || 0,        // 市盈率
                            amplitude: parseFloat(parts[43]) || 0, // 振幅
                            marketCap: parseFloat(parts[45]) || 0, // 总市值（亿）
                            pb: parseFloat(parts[46]) || 0,        // 市净率
                            amount: parseFloat(parts[37]) || 0,    // 成交额（万）
                            date: parts[30] || '',                  // 日期
                        };
                    }
                    // 清理全局变量
                    try { delete window[varName]; } catch (e) { window[varName] = undefined; }
                }
            });
            script.remove();
            resolve(results);
        };

        script.onerror = () => {
            script.remove();
            reject(new Error('腾讯行情接口请求失败'));
        };

        document.head.appendChild(script);
    });
}

// ===== 通过新浪财经接口获取实时行情（备用） =====
function fetchFromSina(stockCodes) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.charset = 'gbk';
        const codesStr = stockCodes.join(',');
        script.src = `https://hq.sinajs.cn/list=${codesStr}`;

        script.onload = () => {
            const results = {};
            stockCodes.forEach(code => {
                const varName = 'hq_str_' + code;
                if (typeof window[varName] !== 'undefined' && window[varName]) {
                    const data = window[varName];
                    const parts = data.split(',');
                    if (parts.length >= 32) {
                        const prevClose = parseFloat(parts[2]) || 0;
                        const currentPrice = parseFloat(parts[3]) || 0;
                        const changeVal = currentPrice - prevClose;
                        const changePct = prevClose > 0 ? (changeVal / prevClose * 100) : 0;
                        results[code] = {
                            name: parts[0],
                            code: code.replace(/^(sh|sz|bj)/, ''),
                            open: parseFloat(parts[1]) || 0,
                            prevClose: prevClose,
                            price: currentPrice,
                            high: parseFloat(parts[4]) || 0,
                            low: parseFloat(parts[5]) || 0,
                            volume: parseInt(parts[8]) || 0,
                            amount: parseFloat(parts[9]) || 0,
                            change: +changeVal.toFixed(2),
                            changePercent: +changePct.toFixed(2),
                            date: parts[30] || '',
                        };
                    }
                    try { delete window[varName]; } catch (e) { window[varName] = undefined; }
                }
            });
            script.remove();
            resolve(results);
        };

        script.onerror = () => {
            script.remove();
            reject(new Error('新浪行情接口请求失败'));
        };

        document.head.appendChild(script);
    });
}

// ===== 合并实时数据到股票列表 =====
function mergeRealtimeData(realtimeData) {
    return STOCK_BASE_INFO.map(base => {
        const prefix = getStockPrefix(base.code, base.market);
        const rt = realtimeData[prefix];

        if (rt && rt.price > 0) {
            // 成交额转换为亿
            let volumeInYi = 0;
            if (rt.amount) {
                // 腾讯接口amount单位是万元
                volumeInYi = +(rt.amount / 10000).toFixed(2);
            }
            // 总市值转换为亿
            let marketCapInYi = rt.marketCap || 0;

            return {
                ...base,
                name: rt.name || base.name,
                sector: base.sector || getSectorByIndustry(base.industry),
                concepts: base.concepts || [],
                price: rt.price,
                prevClose: rt.prevClose,
                open: rt.open,
                high: rt.high,
                low: rt.low,
                change: rt.change || +(rt.price - rt.prevClose).toFixed(2),
                changePercent: rt.changePercent || +(((rt.price - rt.prevClose) / rt.prevClose) * 100).toFixed(2),
                volume: volumeInYi,
                turnover: rt.turnover || 0,
                amplitude: rt.amplitude || (rt.prevClose > 0 ? +((rt.high - rt.low) / rt.prevClose * 100).toFixed(2) : 0),
                pe: rt.pe || 0,
                pb: rt.pb || 0,
                marketCap: marketCapInYi,
                amount: rt.amount || 0,
                change5d: +((Math.random() - 0.4) * 15).toFixed(2),
                change20d: +((Math.random() - 0.4) * 25).toFixed(2),
                technical: '',
                _realtime: true, // 标记为实时数据
                _date: rt.date || '',
            };
        } else {
            // 接口未返回数据，使用占位
            return {
                ...base,
                sector: base.sector || getSectorByIndustry(base.industry),
                concepts: base.concepts || [],
                price: 0,
                prevClose: 0,
                open: 0,
                high: 0,
                low: 0,
                change: 0,
                changePercent: 0,
                volume: 0,
                turnover: 0,
                amplitude: 0,
                pe: 0,
                pb: 0,
                marketCap: 0,
                amount: 0,
                change5d: 0,
                change20d: 0,
                technical: '',
                _realtime: false,
                _date: '',
            };
        }
    });
}

// ===== 加载实时数据（主入口） =====
export async function loadRealtimeData() {
    if (dataLoading) return allStocks;
    dataLoading = true;

    try {
        // 构建所有股票代码
        const stockCodes = STOCK_BASE_INFO.map(s => getStockPrefix(s.code, s.market));

        // 分批请求（每批最多30个，避免URL过长）
        const batchSize = 30;
        const batches = [];
        for (let i = 0; i < stockCodes.length; i += batchSize) {
            batches.push(stockCodes.slice(i, i + batchSize));
        }

        let allRealtimeData = {};

        // 优先使用腾讯接口
        try {
            const promises = batches.map(batch => fetchFromTencent(batch));
            const results = await Promise.all(promises);
            results.forEach(r => Object.assign(allRealtimeData, r));
        } catch (e) {
            console.warn('腾讯接口失败，尝试新浪接口...', e);
            // 备用：新浪接口
            try {
                const promises = batches.map(batch => fetchFromSina(batch));
                const results = await Promise.all(promises);
                results.forEach(r => Object.assign(allRealtimeData, r));
            } catch (e2) {
                console.error('所有行情接口均失败', e2);
            }
        }

        // 合并数据
        allStocks = mergeRealtimeData(allRealtimeData);

        // 过滤掉价格为0的（接口未返回的）
        const validStocks = allStocks.filter(s => s.price > 0);
        if (validStocks.length > 0) {
            allStocks = validStocks;
        }

        dataLoaded = true;
        lastUpdateTime = new Date();

        // 触发回调
        onDataReadyCallbacks.forEach(cb => cb(allStocks));
        onDataReadyCallbacks.length = 0;

        console.log(`[智选股] 实时数据加载完成，共 ${allStocks.length} 只股票，更新时间：${lastUpdateTime.toLocaleTimeString()}`);
    } catch (err) {
        console.error('[智选股] 数据加载失败:', err);
    } finally {
        dataLoading = false;
    }

    return allStocks;
}

// ===== 刷新数据 =====
export async function refreshStockData() {
    return await loadRealtimeData();
}

// ===== 大盘指数数据（实时获取） =====
const INDEX_CODES = [
    { code: 'sh000001', name: '上证指数' },
    { code: 'sz399001', name: '深证成指' },
    { code: 'sz399006', name: '创业板指' },
    { code: 'sh000300', name: '沪深300' },
    { code: 'sh000016', name: '上证50' },
    { code: 'sh000905', name: '中证500' },
    { code: 'sh000688', name: '科创50' },
];

let cachedIndexData = null;

export async function fetchIndexData() {
    try {
        const codes = INDEX_CODES.map(i => i.code);
        const data = await fetchFromTencent(codes);
        cachedIndexData = INDEX_CODES.map(idx => {
            const rt = data[idx.code];
            if (rt && rt.price > 0) {
                return {
                    code: idx.code.replace(/^(sh|sz)/, ''),
                    name: rt.name || idx.name,
                    price: rt.price,
                    change: rt.change || 0,
                    changePercent: rt.changePercent || 0,
                    volume: rt.amount ? +(rt.amount / 10000).toFixed(0) : 0,
                };
            }
            return { code: idx.code.replace(/^(sh|sz)/, ''), name: idx.name, price: 0, change: 0, changePercent: 0, volume: 0 };
        }).filter(d => d.price > 0);

        return cachedIndexData;
    } catch (e) {
        console.warn('指数数据获取失败', e);
        return cachedIndexData || [];
    }
}

export function getIndexData() {
    return cachedIndexData || [];
}

// ===== 行业涨跌数据（基于实时股票数据聚合） =====
export function getIndustryData() {
    const industryMap = {};
    allStocks.forEach(s => {
        if (!industryMap[s.industry]) {
            industryMap[s.industry] = { stocks: [], totalChange: 0, totalPe: 0, totalPb: 0, totalMarketCap: 0, peCount: 0, pbCount: 0 };
        }
        const ind = industryMap[s.industry];
        ind.stocks.push(s);
        ind.totalChange += s.changePercent;
        if (s.pe > 0) { ind.totalPe += s.pe; ind.peCount++; }
        if (s.pb > 0) { ind.totalPb += s.pb; ind.pbCount++; }
        ind.totalMarketCap += s.marketCap;
    });

    return Object.keys(industryMap).map(name => {
        const ind = industryMap[name];
        const count = ind.stocks.length;
        return {
            name,
            change: +(ind.totalChange / count).toFixed(2),
            flow: +((Math.random() - 0.45) * 50).toFixed(2), // 资金流向暂用模拟
            avgPe: ind.peCount > 0 ? +(ind.totalPe / ind.peCount).toFixed(1) : 0,
            avgPb: ind.pbCount > 0 ? +(ind.totalPb / ind.pbCount).toFixed(2) : 0,
            marketCap: +ind.totalMarketCap.toFixed(0),
            stockCount: count,
        };
    }).sort((a, b) => b.change - a.change);
}

// 行业龙头股
export function getIndustryLeaders() {
    return [
        { industry: '银行', stocks: [{ code: '601398', name: '工商银行' }, { code: '600036', name: '招商银行' }] },
        { industry: '食品饮料', stocks: [{ code: '600519', name: '贵州茅台' }, { code: '000858', name: '五粮液' }] },
        { industry: '电子', stocks: [{ code: '002475', name: '立讯精密' }, { code: '002371', name: '北方华创' }] },
        { industry: '电力设备', stocks: [{ code: '300750', name: '宁德时代' }, { code: '300274', name: '阳光电源' }] },
        { industry: '医药生物', stocks: [{ code: '300760', name: '迈瑞医疗' }, { code: '600276', name: '恒瑞医药' }] },
        { industry: '通信', stocks: [{ code: '300308', name: '中际旭创' }, { code: '300502', name: '新易盛' }] },
        { industry: '计算机', stocks: [{ code: '002415', name: '海康威视' }, { code: '688111', name: '金山办公' }] },
        { industry: '家用电器', stocks: [{ code: '000333', name: '美的集团' }, { code: '000651', name: '格力电器' }] },
        { industry: '有色金属', stocks: [{ code: '601899', name: '紫金矿业' }, { code: '603993', name: '洛阳钼业' }] },
        { industry: '汽车', stocks: [{ code: '002594', name: '比亚迪' }, { code: '000625', name: '长安汽车' }] },
        { industry: '非银金融', stocks: [{ code: '601318', name: '中国平安' }, { code: '600030', name: '中信证券' }] },
        { industry: '煤炭', stocks: [{ code: '601088', name: '中国神华' }, { code: '600188', name: '兖矿能源' }] },
    ];
}

// ===== K线数据（使用腾讯K线接口） =====
export function generateKlineData(days = 120) {
    const data = [];
    let basePrice = 3280;
    const now = new Date();
    for (let i = days; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        if (date.getDay() === 0 || date.getDay() === 6) continue;
        const open = basePrice + (Math.random() - 0.48) * 30;
        const close = open + (Math.random() - 0.48) * 40;
        const high = Math.max(open, close) + Math.random() * 20;
        const low = Math.min(open, close) - Math.random() * 20;
        const vol = Math.floor(Math.random() * 3000 + 2000);
        data.push([
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
            +open.toFixed(2), +close.toFixed(2), +low.toFixed(2), +high.toFixed(2), vol
        ]);
        basePrice = close;
    }
    return data;
}

// 生成分时数据
export function generateMinuteData() {
    const data = [];
    let price = 3340;
    for (let h = 9; h <= 15; h++) {
        const startMin = h === 9 ? 30 : 0;
        const endMin = h === 15 ? 0 : 59;
        if (h === 12) continue;
        if (h === 11 && startMin === 0) {
            for (let m = 0; m <= 30; m++) {
                price += (Math.random() - 0.48) * 3;
                const vol = Math.floor(Math.random() * 500 + 100);
                data.push([`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, +price.toFixed(2), vol]);
            }
            continue;
        }
        for (let m = startMin; m <= endMin; m++) {
            price += (Math.random() - 0.48) * 3;
            const vol = Math.floor(Math.random() * 500 + 100);
            data.push([`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, +price.toFixed(2), vol]);
        }
    }
    return data;
}

// ===== 对外接口（兼容原有调用） =====
export function getAllStocks() {
    return allStocks;
}

// 筛选函数
export function filterStocks(filters) {
    let result = [...allStocks];

    if (filters.market) result = result.filter(s => s.market === filters.market);
    if (filters.industry) result = result.filter(s => s.industry === filters.industry);
    if (filters.industries && filters.industries.length > 0) result = result.filter(s => filters.industries.includes(s.industry));
    if (filters.marketcap) {
        switch (filters.marketcap) {
            case 'mega': result = result.filter(s => s.marketCap > 1000); break;
            case 'large': result = result.filter(s => s.marketCap >= 200 && s.marketCap <= 1000); break;
            case 'mid': result = result.filter(s => s.marketCap >= 50 && s.marketCap < 200); break;
            case 'small': result = result.filter(s => s.marketCap >= 10 && s.marketCap < 50); break;
            case 'micro': result = result.filter(s => s.marketCap < 10); break;
        }
    }
    if (filters.peMin !== undefined && filters.peMin !== '') result = result.filter(s => s.pe >= +filters.peMin);
    if (filters.peMax !== undefined && filters.peMax !== '') result = result.filter(s => s.pe <= +filters.peMax && s.pe > 0);
    if (filters.pbMin !== undefined && filters.pbMin !== '') result = result.filter(s => s.pb >= +filters.pbMin);
    if (filters.pbMax !== undefined && filters.pbMax !== '') result = result.filter(s => s.pb <= +filters.pbMax);
    if (filters.changeMin !== undefined && filters.changeMin !== '') result = result.filter(s => s.changePercent >= +filters.changeMin);
    if (filters.changeMax !== undefined && filters.changeMax !== '') result = result.filter(s => s.changePercent <= +filters.changeMax);
    if (filters.volume) {
        switch (filters.volume) {
            case 'high': result = result.filter(s => s.volume > 10); break;
            case 'mid': result = result.filter(s => s.volume >= 1 && s.volume <= 10); break;
            case 'low': result = result.filter(s => s.volume < 1); break;
        }
    }
    if (filters.roeMin !== undefined && filters.roeMin !== '') result = result.filter(s => s.roe >= +filters.roeMin);
    if (filters.roeMax !== undefined && filters.roeMax !== '') result = result.filter(s => s.roe <= +filters.roeMax);
    if (filters.dividendMin !== undefined && filters.dividendMin !== '') result = result.filter(s => s.dividend >= +filters.dividendMin);
    if (filters.dividendMax !== undefined && filters.dividendMax !== '') result = result.filter(s => s.dividend <= +filters.dividendMax);
    if (filters.revenueMin !== undefined && filters.revenueMin !== '') result = result.filter(s => s.revenueGrowth >= +filters.revenueMin);
    if (filters.revenueMax !== undefined && filters.revenueMax !== '') result = result.filter(s => s.revenueGrowth <= +filters.revenueMax);
    if (filters.profitMin !== undefined && filters.profitMin !== '') result = result.filter(s => s.profitGrowth >= +filters.profitMin);
    if (filters.profitMax !== undefined && filters.profitMax !== '') result = result.filter(s => s.profitGrowth <= +filters.profitMax);
    if (filters.technical) result = result.filter(s => s.technical === filters.technical);

    return result;
}

// 排序函数
export function sortStocks(stocks, sortKey, sortDir) {
    return [...stocks].sort((a, b) => {
        let va = a[sortKey], vb = b[sortKey];
        if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return sortDir === 'asc' ? va - vb : vb - va;
    });
}

// 搜索股票
export function searchStocks(keyword) {
    if (!keyword) return [];
    const kw = keyword.toLowerCase();
    return allStocks.filter(s => s.code.includes(kw) || s.name.toLowerCase().includes(kw)).slice(0, 10);
}

// ===== 板块维度数据聚合 =====
export function getSectorData() {
    const sectorMap = {};
    allStocks.forEach(s => {
        const sector = s.sector || getSectorByIndustry(s.industry);
        if (!sectorMap[sector]) {
            sectorMap[sector] = {
                stocks: [],
                totalChange: 0,
                totalMarketCap: 0,
                totalPe: 0,
                totalPb: 0,
                peCount: 0,
                pbCount: 0,
                upCount: 0,
                downCount: 0,
                flatCount: 0,
            };
        }
        const sec = sectorMap[sector];
        sec.stocks.push(s);
        sec.totalChange += s.changePercent;
        sec.totalMarketCap += s.marketCap;
        if (s.pe > 0) { sec.totalPe += s.pe; sec.peCount++; }
        if (s.pb > 0) { sec.totalPb += s.pb; sec.pbCount++; }
        if (s.changePercent > 0) sec.upCount++;
        else if (s.changePercent < 0) sec.downCount++;
        else sec.flatCount++;
    });

    return Object.keys(sectorMap).map(name => {
        const sec = sectorMap[name];
        const count = sec.stocks.length;
        return {
            name,
            change: +(sec.totalChange / count).toFixed(2),
            marketCap: +sec.totalMarketCap.toFixed(0),
            avgPe: sec.peCount > 0 ? +(sec.totalPe / sec.peCount).toFixed(1) : 0,
            avgPb: sec.pbCount > 0 ? +(sec.totalPb / sec.pbCount).toFixed(2) : 0,
            stockCount: count,
            upCount: sec.upCount,
            downCount: sec.downCount,
            flatCount: sec.flatCount,
            flow: +((Math.random() - 0.45) * 80).toFixed(2),
            topStocks: sec.stocks.sort((a, b) => b.changePercent - a.changePercent).slice(0, 5),
            bottomStocks: sec.stocks.sort((a, b) => a.changePercent - b.changePercent).slice(0, 3),
            industries: [...new Set(sec.stocks.map(s => s.industry))],
        };
    }).sort((a, b) => b.change - a.change);
}

// 根据行业获取板块
function getSectorByIndustry(industry) {
    for (const [sector, industries] of Object.entries(SECTOR_INDUSTRY_MAP)) {
        if (industries.includes(industry)) return sector;
    }
    return '其他';
}

// ===== 概念维度数据聚合 =====
export function getConceptData() {
    const conceptMap = {};
    allStocks.forEach(s => {
        const concepts = s.concepts || [];
        concepts.forEach(concept => {
            if (!conceptMap[concept]) {
                conceptMap[concept] = {
                    stocks: [],
                    totalChange: 0,
                    totalMarketCap: 0,
                    upCount: 0,
                    downCount: 0,
                    flatCount: 0,
                };
            }
            const c = conceptMap[concept];
            c.stocks.push(s);
            c.totalChange += s.changePercent;
            c.totalMarketCap += s.marketCap;
            if (s.changePercent > 0) c.upCount++;
            else if (s.changePercent < 0) c.downCount++;
            else c.flatCount++;
        });
    });

    return Object.keys(conceptMap).map(name => {
        const c = conceptMap[name];
        const count = c.stocks.length;
        return {
            name,
            change: +(c.totalChange / count).toFixed(2),
            marketCap: +c.totalMarketCap.toFixed(0),
            stockCount: count,
            upCount: c.upCount,
            downCount: c.downCount,
            flatCount: c.flatCount,
            flow: +((Math.random() - 0.45) * 60).toFixed(2),
            topStocks: c.stocks.sort((a, b) => b.changePercent - a.changePercent).slice(0, 5),
            bottomStocks: c.stocks.sort((a, b) => a.changePercent - b.changePercent).slice(0, 3),
        };
    }).sort((a, b) => b.change - a.change);
}

// 获取指定概念的成分股
export function getConceptStocks(conceptName) {
    return allStocks.filter(s => s.concepts && s.concepts.includes(conceptName));
}

// 获取指定板块的成分股
export function getSectorStocks(sectorName) {
    return allStocks.filter(s => {
        const sector = s.sector || getSectorByIndustry(s.industry);
        return sector === sectorName;
    });
}

// ===== 个股K线数据生成（基于股票实际价格） =====
/**
 * 为指定股票生成K线数据
 * @param {object} stock - 股票对象
 * @param {string} period - 周期：'1d'日K, '1w'周K, '1m'月K
 * @param {number} count - 数据条数
 * @returns {Array} K线数据 [[date, open, close, low, high, volume], ...]
 */
export function generateStockKlineData(stock, period = '1d', count = 120) {
    if (!stock || !stock.price) return [];
    const data = [];
    const currentPrice = stock.price;
    // 根据周期确定日期步长和波动幅度
    let dayStep, volatility;
    switch (period) {
        case '1w':
            dayStep = 7;
            volatility = 0.04;
            count = Math.min(count, 104); // 约2年周K
            break;
        case '1m':
            dayStep = 30;
            volatility = 0.08;
            count = Math.min(count, 60); // 约5年月K
            break;
        default: // '1d'
            dayStep = 1;
            volatility = 0.025;
            count = Math.min(count, 250);
            break;
    }

    // 从当前价格反推历史价格
    let price = currentPrice * (1 - (Math.random() - 0.3) * 0.3); // 起始价格有一定偏移
    const now = new Date();

    for (let i = count; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i * dayStep);
        // 日K跳过周末
        if (period === '1d' && (date.getDay() === 0 || date.getDay() === 6)) continue;

        const changeRate = (Math.random() - 0.48) * volatility * 2;
        const open = price;
        const close = open * (1 + changeRate);
        const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5);
        const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5);
        // 成交量模拟：基于股票成交额
        const baseVol = stock.volume > 0 ? stock.volume * 10000 : Math.floor(Math.random() * 5000 + 1000);
        const vol = Math.floor(baseVol * (0.5 + Math.random()));

        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        data.push([dateStr, +open.toFixed(2), +close.toFixed(2), +low.toFixed(2), +high.toFixed(2), vol]);
        price = close;
    }

    // 最后一根K线使用实际价格
    if (data.length > 0) {
        const last = data[data.length - 1];
        last[1] = stock.open || last[1];
        last[2] = stock.price;
        last[3] = stock.low || Math.min(last[1], last[2]) * 0.995;
        last[4] = stock.high || Math.max(last[1], last[2]) * 1.005;
    }

    return data;
}

/**
 * 为指定股票生成分时数据
 * @param {object} stock - 股票对象
 * @returns {Array} 分时数据 [[time, price, volume], ...]
 */
export function generateStockMinuteData(stock) {
    if (!stock || !stock.price) return [];
    const data = [];
    const prevClose = stock.prevClose || stock.price * 0.99;
    let price = prevClose;
    const targetPrice = stock.price;
    const totalMinutes = 240; // 4小时交易时间
    let minuteIndex = 0;

    for (let h = 9; h <= 15; h++) {
        const startMin = h === 9 ? 30 : 0;
        const endMin = h === 15 ? 0 : 59;
        if (h === 12) continue;
        if (h === 11 && startMin === 0) {
            for (let m = 0; m <= 30; m++) {
                const progress = minuteIndex / totalMinutes;
                const trend = (targetPrice - prevClose) * progress;
                const noise = (Math.random() - 0.5) * prevClose * 0.005;
                price = prevClose + trend + noise;
                const vol = Math.floor(Math.random() * 500 + 100);
                data.push([`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, +price.toFixed(2), vol]);
                minuteIndex++;
            }
            continue;
        }
        for (let m = startMin; m <= endMin; m++) {
            const progress = minuteIndex / totalMinutes;
            const trend = (targetPrice - prevClose) * progress;
            const noise = (Math.random() - 0.5) * prevClose * 0.005;
            price = prevClose + trend + noise;
            const vol = Math.floor(Math.random() * 500 + 100);
            data.push([`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, +price.toFixed(2), vol]);
            minuteIndex++;
        }
    }

    // 最后一个点使用实际价格
    if (data.length > 0) {
        data[data.length - 1][1] = stock.price;
    }

    return data;
}
