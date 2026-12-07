/*
 * IP Check — Loon 移植版
 * 原作: unknownTokyo《IP Check》(Egern 版, surge-list 仓库), 脚本逻辑与数据映射均为原作者成果
 * 移植说明: 原版使用 Egern 的 ctx 脚本 API, Loon 不支持; 本版仅重写输入/输出适配层
 *   ($response / $httpClient / $done), 核心逻辑(城市翻译/IP格式化/纯净度/测速计算)与原版一致
 * 显示端: 与原版相同, 配合支持「IP 信息 URL」的显示方式使用 (http://ipwho.de/json)
 */
const codeMap = { HK: '🇭🇰 香港', TW: '🇼🇸 台湾', SG: '🇸🇬 新加坡', JP: '🇯🇵 日本', KR: '🇰🇷 韩国', US: '🇺🇸 美国', DE: '🇩🇪 德国', GB: '🇬🇧 英国', NL: '🇳🇱 荷兰', FR: '🇫🇷 法国', CA: '🇨🇦 加拿大', AU: '🇦🇺 澳大利亚', TR: '🇹🇷 土耳其', MO: '🇲🇴 澳门', RU: '🇷🇺 俄罗斯' };

const cityMap = {

  // 中国香港
  'aberdeen': '香港仔',
  'causeway bay': '铜锣湾',
  'central': '中环',
  'chai wan': '柴湾',
  'cheung sha wan': '长沙湾',
  'hong kong': '香港',
  'kowloon': '九龙',
  'kwai chung': '葵涌',
  'kwun tong': '观塘',
  'lai chi kok': '荔枝角',
  'sha tin': '沙田',
  'shatin': '沙田',
  'tai po': '大埔',
  'tseung kwan o': '将军澳',
  'tsing yi': '青衣',
  'tsuen wan': '荃湾',
  'tuen mun': '屯门',
  'wan chai': '湾仔',
  'yuen long': '元朗',

  // 中国台湾
  'banqiao': '板桥',
  'changhua': '彰化',
  'hsinchu': '新竹',
  'kaohsiung': '高雄',
  'new taipei': '新北',
  'taichung': '台中',
  'tainan': '台南',
  'taipei': '台北',
  'taoyuan': '桃园',
  'xizhi': '汐止',
  'zhubei': '竹北',

  // 新加坡
  'singapore': '新加坡',
  'loyang': '罗央',

  // 日本
  'akita': '秋田',
  'chiba': '千叶',
  'fukuoka': '福冈',
  'inzai': '印西',
  'ishikari': '石狩',
  'kanagawa': '神奈川',
  'kawasaki': '川崎',
  'kobe': '神户',
  'koto': '江东区',
  'kyoto': '京都',
  'nagoya': '名古屋',
  'osaka': '大阪',
  'saitama': '埼玉',
  'sapporo': '札幌',
  'sendai': '仙台',
  'shibuya': '涩谷',
  'shinagawa': '品川',
  'shinjuku': '新宿',
  'tokyo': '东京',
  'narita': '成田',
  'chiba': '千叶',
  'kyoto': '京都',
  'fukuoka': '福冈',
  'nagoya': '名古屋',
  'sapporo': '札幌',
  'yokohama': '横滨',
  'kobe': '神户',
  'sendai': '仙台',
  'hiroshima': '广岛',
  'okinawa': '冲绳',
  'naha': '那霸',
  'toyosu': '丰洲',
  'yokohama': '横滨',

  // 韩国
  'anyang': '安养',
  'busan': '釜山',
  'chuncheon': '春川',
  'daegu': '大邱',
  'daejeon': '大田',
  'gangnam gu': '江南区',
  'gangseo gu': '江西区',
  'geumcheon gu': '衿川区',
  'guro gu': '九老区',
  'gwangju': '光州',
  'incheon': '仁川',
  'jeju': '济州',
  'mapo gu': '麻浦区',
  'seocho gu': '瑞草区',
  'seongdong gu': '城东区',
  'seongnam': '城南',
  'seoul': '首尔',
  'songpa gu': '松坡区',
  'suwon': '水原',
  'ulsan': '蔚山',
  'yeongdeungpo gu': '永登浦区',
  'yongsan gu': '龙山区',

  // 美国
  'ashburn': '阿什本',
  'atlanta': '亚特兰大',
  'boston': '波士顿',
  'buffalo': '布法罗',
  'carteret': '卡特雷特',
  'cary': '凯瑞',
  'charlotte': '夏洛特',
  'chicago': '芝加哥',
  'cleveland': '克利夫兰',
  'clifton': '克利夫顿',
  'council bluffs': '康索尔布拉夫斯',
  'dallas': '达拉斯',
  'denver': '丹佛',
  'detroit': '底特律',
  'durham': '达勒姆',
  'fort worth': '沃斯堡',
  'fremont': '弗里蒙特',
  'herndon': '赫恩登',
  'hillsboro': '希尔斯伯勒',
  'houston': '休斯顿',
  'jacksonville': '杰克逊维尔',
  'kansas city': '堪萨斯城',
  'las vegas': '拉斯维加斯',
  'los angeles': '洛杉矶',
  'mclean': '麦克林',
  'miami': '迈阿密',
  'minneapolis': '明尼阿波利斯',
  'new york': '纽约',
  'newark': '纽瓦克',
  'north bergen': '北卑尔根',
  'norwalk': '诺沃克',
  'ogden': '奥格登',
  'orlando': '奥兰多',
  'philadelphia': '费城',
  'phoenix': '凤凰城',
  'piscataway': '皮斯卡塔韦',
  'portland': '波特兰',
  'prineville': '普林维尔',
  'provo': '普罗沃',
  'quincy': '昆西',
  'raleigh': '罗利',
  'reston': '雷斯顿',
  'salt lake city': '盐湖城',
  'san francisco': '旧金山',
  'san jose': '圣何塞',
  'sandy': '桑迪',
  'santa clara': '圣克拉拉',
  'santa monica': '圣塔莫尼卡',
  'seattle': '西雅图',
  'secaucus': '塞考克斯',
  'somerset': '萨默塞特',
  'sunnyvale': '桑尼维尔',
  'tampa': '坦帕',
  'the dalles': '达尔斯',

  // 德国
  'berlin': '柏林',
  'dusseldorf': '杜塞尔多夫',
  'falkenstein': '法尔肯施泰因',
  'frankfurt': '法兰克福',
  'hamburg': '汉堡',
  'munich': '慕尼黑',
  'nuremberg': '纽伦堡',
  'stuttgart': '斯图加特',

  // 英国
  'canary wharf': '金丝雀码头',
  'london': '伦敦',
  'manchester': '曼彻斯特',
  'reading': '雷丁',
  'slough': '斯劳',

  // 荷兰
  'amsterdam': '阿姆斯特丹',
  'eindhoven': '埃因霍温',
  'haarlem': '哈勒姆',
  'rotterdam': '鹿特丹',
  'schiphol': '史基浦',
  'utrecht': '乌德勒支',

  // 法国
  'lyon': '里昂',
  'marseille': '马赛',
  'paris': '巴黎',
  'strasbourg': '斯特拉斯堡',

  // 加拿大
  'beauharnois': '博阿努瓦',
  'montreal': '蒙特利尔',
  'toronto': '多伦多',
  'vancouver': '温哥华',

  // 澳大利亚
  'brisbane': '布里斯班',
  'melbourne': '墨尔本',
  'perth': '珀斯',
  'sydney': '悉尼',

  // 土耳其
  'ankara': '安卡拉',
  'istanbul': '伊斯坦布尔',
  'izmir': '伊兹密尔',

  // 中国澳门
  'macao': '澳门',
  'macau': '澳门',

  // 俄罗斯
  'moscow': '莫斯科',
  'saint petersburg': '圣彼得堡',
  'st petersburg': '圣彼得堡'
};

const IPPURE_RESIDENTIAL_KEYS = ['isResidential', 'is_residential', 'residential'];
const IPPURE_RISK_KEYS = ['fraudScore', 'riskScore', 'risk_score', 'score'];

let CITY_REGEX = null;
let CITY_REGEX_READY = false;

function now() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function isEnvOn(v) {
  return String(v || '').trim() === '开启';
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getCityRegex() {
  if (CITY_REGEX_READY) return CITY_REGEX;

  const keys = Object.keys(cityMap)
    .sort((a, b) => b.length - a.length);

  CITY_REGEX = keys.length
    ? new RegExp('\\b(' + keys.map(escapeRegExp).join('|') + ')\\b')
    : null;

  CITY_REGEX_READY = true;
  return CITY_REGEX;
}

function normalizeCityKey(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f.,]/g, '')
    .replace(/[-_\s]+/g, ' ');
}

function translateCity(text) {
  if (typeof text !== 'string') return '';

  const raw = text.trim();
  if (!raw) return '';

  const lower = raw.toLowerCase();

  let translated = cityMap[lower];
  if (translated) return translated;

  const key = normalizeCityKey(raw);
  if (!key) return raw;

  if (key !== lower) {
    translated = cityMap[key];
    if (translated) return translated;
  }

  const regex = getCityRegex();
  if (regex) {
    const match = regex.exec(key);
    if (match) return cityMap[match[1]];
  }

  return raw;
}

function parseBooleanLike(v) {
  if (typeof v === 'boolean') return v;

  if (typeof v === 'number') {
    if (v === 1) return true;
    if (v === 0) return false;
    return undefined;
  }

  if (typeof v === 'string') {
    switch (v.trim().toLowerCase()) {
      case 'true':
      case '1':
      case 'yes':
      case 'y':
        return true;

      case 'false':
      case '0':
      case 'no':
      case 'n':
        return false;

      default:
        return undefined;
    }
  }

  return undefined;
}

function pickFirstValidField(obj, keys) {
  if (!obj || typeof obj !== 'object') return undefined;

  for (let i = 0; i < keys.length; i++) {
    const value = obj[keys[i]];
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }

  return undefined;
}

function parsePositiveFloat(v, fallback) {
  const n = Number.parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function isValidIPInfoObject(data) {
  return (
    data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    typeof data.ip === 'string' &&
    data.ip.trim() !== ''
  );
}

function pickIPPureData(d) {
  if (!d || typeof d !== 'object') return null;

  if (d.data && typeof d.data === 'object') return d.data;
  if (d.result && typeof d.result === 'object') return d.result;

  return d;
}

function formatNativeType(isResidential) {
  if (isResidential === true) return '原生住宅';
  if (isResidential === false) return '商业机房';

  return null;
}

function formatRiskLevel(risk) {
  if (risk === undefined || risk === null || risk === '') return null;

  const score = Number(risk);
  if (!Number.isFinite(score)) return null;

  if (score >= 80) return `极高风险 (${score})`;
  if (score >= 70) return `高风险 (${score})`;
  if (score >= 40) return `中等风险 (${score})`;

  return `纯净低危 (${score})`;
}

function makeIPPureStatus(failed, reason) {
  if (reason) {
    console.log(failed ? 'IPPure不可用:' : '暂无评级:', reason);
  }

  return {
    failed,
    nativeText: null,
    riskText: failed ? null : '暂无评级'
  };
}

function normalizeIPPureInfo(d) {
  const data = pickIPPureData(d);
  if (!data) return makeIPPureStatus(false, 'IPPure返回数据为空');

  const rawResidential = pickFirstValidField(data, IPPURE_RESIDENTIAL_KEYS);
  const rawRiskScore = pickFirstValidField(data, IPPURE_RISK_KEYS);

  const nativeText = formatNativeType(parseBooleanLike(rawResidential));
  const riskText = formatRiskLevel(rawRiskScore);

  if (!nativeText && !riskText) {
    console.log('IPPure字段缺失，返回字段:', Object.keys(data).join(','));
    return makeIPPureStatus(false, '缺少fraudScore和isResidential字段');
  }

  return {
    failed: false,
    nativeText,
    riskText
  };
}

function formatIPPureText(ipPureInfo) {
  if (!ipPureInfo) return null;
  if (ipPureInfo.failed) return 'IPPure信息获取失败';

  const nativeText = ipPureInfo.nativeText;
  const riskText = ipPureInfo.riskText;

  if (nativeText && riskText) return `${nativeText}·${riskText}`;

  return nativeText || riskText || '暂无评级';
}

function normalizePlaceNameForCompare(text) {
  return String(text || '')
    .replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '')
    .replace(/\s+/g, '')
    .replace(/[·・.。,_-]/g, '')
    .trim()
    .toLowerCase();
}

function getCountryName(ipInfo) {
  const countryCode = String(ipInfo?.country_code || '').toUpperCase();

  return (
    codeMap[countryCode] ||
    countryCode ||
    '未知'
  ).trim();
}

function formatLocationName(ipInfo) {
  const countryName = getCountryName(ipInfo);

  const cityName = typeof ipInfo.city_name_zh === 'string'
    ? ipInfo.city_name_zh.trim()
    : '';

  if (!cityName) {
    return countryName;
  }

  const normalizedCountry = normalizePlaceNameForCompare(countryName);
  const normalizedCity = normalizePlaceNameForCompare(cityName);

  if (
    normalizedCountry &&
    normalizedCity &&
    normalizedCountry.endsWith(normalizedCity)
  ) {
    return countryName;
  }

  return `${countryName}·${cityName}`;
}

function modResponseBody(ipInfo, speedMbps, ipPureInfo) {
  const ipPureText = formatIPPureText(ipPureInfo);

  const body = {
    'IP地址': ipInfo.ip || '未知',

    '出口': formatLocationName(ipInfo),

    '互联网服务提供商': ipInfo.asn
      ? `AS${ipInfo.asn} ${ipInfo.as_desc || ''}`.trim()
      : '未知',

    '客户端': ipInfo.user_agent
      ? ipInfo.user_agent.replace(/^egern/i, 'Egern').replace(/^loon/i, 'Loon')
      : 'Loon'
  };

  if (speedMbps) {
    body['下行带宽'] = speedMbps;
  }

  if (ipPureText) {
    body['IP纯净度'] = ipPureText;
  }

  return body;
}


// ===== Loon 适配层（原版为 Egern ctx API，以下为移植代码）=====
function parseArgument() {
  let a = (typeof $argument !== 'undefined') ? $argument : null;
  if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = {}; } }
  if (Array.isArray(a)) a = a[0] || {};
  return (a && typeof a === 'object') ? a : {};
}
const ARG = parseArgument();
const POLICY = ARG.policy || '全球手动策略';

function httpGet(url, opts) {
  opts = opts || {};
  return new Promise((resolve, reject) => {
    const req = { url: url, headers: opts.headers || {}, timeout: opts.timeout || 10 };
    if (opts.binary) req['binary-mode'] = true;
    if (POLICY) req.node = POLICY;
    $httpClient.get(req, (err, resp, body) => {
      if (err) return reject(new Error(String(err)));
      resolve({ status: resp && resp.status, headers: (resp && resp.headers) || {}, body: body });
    });
  });
}

function headerGet(headers, name) {
  if (!headers) return '';
  const lower = name.toLowerCase();
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() === lower) return headers[k];
  }
  return '';
}

async function getSpeedTest(policy, timeoutMs, packetBytes) {
  const start = now();
  try {
    const res = await httpGet('https://speed.cloudflare.com/__down?bytes=' + packetBytes, {
      timeout: Math.max(3, Math.ceil(timeoutMs / 1000) + 3),
      binary: true
    });
    if (res.status < 200 || res.status >= 300) throw new Error('HTTP ' + res.status);
    let bytes = 0;
    const b = res.body;
    if (b) {
      if (typeof b.byteLength === 'number') bytes = b.byteLength;
      else if (typeof b.length === 'number') bytes = b.length;
    }
    if (bytes <= 0) return '⚠️ 测速失败';
    const seconds = (now() - start) / 1000;
    if (seconds < 0.2) return '⚠️ 测速失败';
    return ((bytes * 8) / 1e6 / seconds).toFixed(1) + ' Mbps';
  } catch (e) {
    return '⚠️ 测速失败';
  }
}

async function getIPPureInfo(policy) {
  try {
    const res = await httpGet('https://my.ippure.com/v1/info', { timeout: 6 });
    if (res.status < 200 || res.status >= 300) {
      console.log('IPPure HTTP状态异常:', res.status);
      return makeIPPureStatus(true, 'HTTP ' + res.status);
    }
    let d = res.body;
    if (typeof d === 'string') d = JSON.parse(d);
    if (!d || typeof d !== 'object') return makeIPPureStatus(false, 'IPPure返回内容为空');
    return normalizeIPPureInfo(d);
  } catch (e) {
    console.log('IPPure信息获取失败:', e);
    return makeIPPureStatus(true, 'IPPure请求失败或超时');
  }
}

function buildHeaders(contentType) {
  const h = {};
  const srcH = ($response && $response.headers) || {};
  for (const k of Object.keys(srcH)) {
    const lk = k.toLowerCase();
    if (lk === 'content-length' || lk === 'content-encoding' || lk === 'etag') continue;
    h[k] = srcH[k];
  }
  if (contentType) h['Content-Type'] = contentType;
  return h;
}

function parseIPInfo() {
  const status = $response && $response.status;
  if (!(status >= 200 && status < 300)) {
    console.log('原始响应状态码非 2xx，跳过改写:', status);
    return { passthrough: true };
  }
  const ct = headerGet($response.headers, 'Content-Type');
  if (!/(?:application|text)\/json|\+json|text\/plain/i.test(ct)) {
    console.log('原始响应不是 JSON-like 类型，跳过改写:', ct || '无 Content-Type');
    return { passthrough: true };
  }
  const text = $response.body || '';
  try {
    const data = JSON.parse(text);
    if (!isValidIPInfoObject(data)) {
      console.log('响应不是预期 IP 信息结构，跳过格式化改写');
      return { ipInfo: null, fallbackBody: text };
    }
    if (typeof data.city_name === 'string' && data.city_name) {
      data.city_name_zh = translateCity(data.city_name);
    }
    return { ipInfo: data };
  } catch (e) {
    console.log('IP信息解析失败，尝试返回原始响应:', e);
    return { ipInfo: null, fallbackBody: text };
  }
}

(async () => {
  try {
    const env = {
      SHOW_SPEED_TEST: ARG.speed,
      SPEED_TEST_PACKET: ARG.packet,
      SPEED_TEST_TIMEOUT: ARG.timeout,
      SHOW_IPPURE: ARG.pure
    };
    const r = parseIPInfo();
    if (r.passthrough) { $done({}); return; }
    if (!r.ipInfo) {
      if (typeof r.fallbackBody === 'string') {
        $done({ headers: buildHeaders(), body: r.fallbackBody });
      } else {
        $done({ headers: buildHeaders('application/json; charset=utf-8'), body: JSON.stringify({ error: 'IP信息解析失败' }) });
      }
      return;
    }
    const showSpeedTest = isEnvOn(env.SHOW_SPEED_TEST) || env.SHOW_SPEED_TEST === true;
    const showIPPure = isEnvOn(env.SHOW_IPPURE) || env.SHOW_IPPURE === true;
    let speedTask = null;
    if (showSpeedTest) {
      const speedTimeoutMs = Math.floor(parsePositiveFloat(env.SPEED_TEST_TIMEOUT, 5) * 1000);
      const packetStr = String(env.SPEED_TEST_PACKET || '3MB');
      const speedPacketBytes = Math.floor(parsePositiveFloat(packetStr, 3) * 1048576);
      speedTask = getSpeedTest(POLICY, speedTimeoutMs, speedPacketBytes);
    }
    const ipPureTask = showIPPure ? getIPPureInfo(POLICY) : null;
    const results = await Promise.all([speedTask, ipPureTask]);
    $done({
      headers: buildHeaders('application/json; charset=utf-8'),
      body: JSON.stringify(modResponseBody(r.ipInfo, results[0], results[1]))
    });
  } catch (e) {
    console.log('IP Check Loon 移植版异常:', e);
    $done({});
  }
})();
