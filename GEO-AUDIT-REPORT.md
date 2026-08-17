# GEO 审计报告:tokenizer.yes-tek.com

**审计日期:** 2026-08-16
**URL:** https://tokenizer.yes-tek.com/
**业务类型:** 免费在线开发者工具(SaaS/Tool 型,无付费、无登录)
**分析页面数:** 1(SPA 无路由,单 URL)
**审计方式:** 5 个专项子代理并行分析(AI 可见性 / 平台就绪 / 技术基础设施 / 内容 E-E-A-T / Schema),结合本地源码逐行核实

---

## 执行摘要

**综合 GEO 得分:17/100(Critical —— 对 AI 系统近乎不可见)**

这是一个**工程质量很高但 GEO 完全空白**的站点:98 个模型、11 个家族的覆盖(含 Kimi K2–K3 自研加载器、SHA-256 词表去重)在同类工具中属于第一梯队,隐私架构(100% 浏览器本地)真实可信。但三个结构性问题让 AI 系统**根本看不到、读不到、也无法引用它**:① 纯客户端渲染,HTML 壳内零内容,GPTBot/ClaudeBot/PerplexityBot 这类不执行 JS 的爬虫只看到一个空 `<div>`;② robots.txt/sitemap.xml/llms.txt 被 nginx SPA 回退全部返回成 index.html;③ 站点从未提交 Google/Bing,当前**零索引、零品牌实体、零外部提及**。好消息是:所有关键修复都廉价且路径清晰,且 GSC 域名验证的 DNS TXT 记录已存在,验证只差一步。

### 得分明细

| 类别 | 得分 | 权重 | 加权分 |
|---|---|---|---|
| AI 可引用性 (Citability) | 14/100 | 25% | 3.5 |
| 品牌权威 (Brand Authority) | 0/100 | 20% | 0.0 |
| 内容 E-E-A-T | 30/100 | 20% | 6.0 |
| 技术 GEO (Technical) | 34/100 | 15% | 5.1 |
| Schema 结构化数据 | 5/100 | 10% | 0.5 |
| 平台优化 (Platform) | 15/100 | 10% | 1.5 |
| **综合 GEO 得分** | | | **16.6 ≈ 17/100** |

**平台就绪度细分:** Google AI Overviews 19 · ChatGPT Web Search 17 · Bing Copilot 15 · Perplexity 14 · Google Gemini 10(全部 Critical)

---

## 严重问题(立即修复)

### C1. 100% 客户端渲染,AI 爬虫看到的是空页面
- **证据:** 线上 HTML 仅 3,266 字节,body 只有空的 `<div id="root">` + 一个沙箱检测内联脚本。H1、副标题、98 个模型列表、图例、10 语言文案全部由 `/assets/index-*.js` 执行后生成。GPTBot、ClaudeBot、PerplexityBot、CCBot 均为 HTTP 抓取、不执行 JS。
- **量化影响:** 正文内容 100% 不可见;全站可索引文本约 95% 损失(仅剩 title + 一条中文 meta description,约 50 词)。
- **修复(按成本从低到高):**
  1. **静态 SEO 壳(当天可做):** 在 `index.html` 的 `#root` 内直接写入真实 H1、介绍段落、模型列表和简短 FAQ。React 18 `createRoot().render()` 挂载时会清空容器子节点,用户无感知,爬虫拿到全部内容(见附录 B-1);
  2. 构建期预渲染(vite prerender / react-snap),Docker 构建阶段在 `vite build` 后执行;
  3. 发布 llms.txt 作为即时可抓取的内容替身。

### C2. robots.txt / sitemap.xml / llms.txt 全部返回 index.html
- **证据:** `/usr/bin/curl` 验证三个路径均返回 HTTP 200、`content-type: text/html`、与首页逐字节相同(3,266 字节)。根因:`docker/nginx.conf:34` 的 `try_files $uri $uri/ /index.html` 回退。
- **影响:** robots.txt 按 RFC 9309 不可解析→降级为"无指令"(AI 爬客事实上被允许,但站点拿不到 sitemap 发现收益,且每个不存在路径都变成软 404 HTML,污染抓取预算与信任);sitemap.xml 无法通过 XML 解析;llms.txt 反而把 AI 代理引向一个空壳。
- **修复:** 在 `public/` 放置真实文件(Vite 会拷入 dist/)+ nginx 精确匹配 location 块(完整配置见附录 B-2/B-3/B-4)。

### C3. 零可引用知识内容
- **证据:** 渲染后 DOM 的可引用性逐块评分,最高块(0–35% 近似误差说明)仅 54.5/100,且全部是 UI 装饰文案。无 H2/H3、无论述段落、无 FAQ、无定义、无对比表。"什么是一个 token""为什么各模型计数不同"等高频问题的答案在本站完全不存在。
- **修复:** 在工具下方加入 1,500–2,500 词服务端可见的说明内容(内容计划见"内容 E-E-A-T"深潜),把 README 里已有的私有数据(0–35% 误差测量、Qwen3 词表自托管 7.8s→0.39s、SHA-256 词表去重)转化为可引用的公开表格。

### C4. Google/Bing 双引擎零索引
- **证据:** `site:tokenizer.yes-tek.com` 在 Google 与 Bing 均无结果;TLS 证书签发于 2026-07-24(站点约 3 周岁),从未提交。AI Overviews 只引用已索引页面——不索引 = 不可能被任何 AI 平台引用。
- **修复:** 立即提交 Search Console(**`yes-tek.com` DNS 已存在 `google-site-verification` TXT 记录,域名级验证只差点击**)、Bing Webmaster Tools、IndexNow。

### C5. 零结构化数据
- **证据:** 线上 HTML 对 `application/ld+json`、`itemscope`、`og:`、`twitter:`、`canonical`、`hreflang` 的 grep 全部为 0 匹配。
- **修复:** 静态写入 `index.html`(不要 React 注入)——完整可用、事实全部经源码核实的 JSON-LD(Organization + WebApplication + WebPage/FAQPage,8 条 FAQ)见附录 B-5。

### C6. 品牌实体在 AI 可见网络上不存在
- **证据:** "tokenizer.yes-tek.com" 与 "yes-tek tokenizer" 网络搜索**零结果**;Wikipedia API 查无;无 Reddit、YouTube、LinkedIn、公开 GitHub 仓库、Product Hunt。"yes-tek" 名称还与三家无关公司(台湾塑料、加拿大 IT、LED 显示)冲突,实体消歧差。
- **修复:** 公开 GitHub 仓库(已具备 Docker 打包,可直接进 github.com/topics/token-counter);r/LocalLLaMA 发真实构建帖(竞品 tiktokenizer 正是这样获得采用的);考虑启用更独特的品牌名。

---

## 高优先级问题(1 周内)

| # | 问题 | 证据 | 修复 |
|---|---|---|---|
| H1 | TTFB 1.5–2.0s(3.2KB 静态文件) | GOST 家用隧道实测 0.878s/1.83s/2.04s | Cloudflare 免费版前置隧道:边缘缓存 immutable `/assets/`、自动 TLS、隐藏源站;目标 <600ms |
| H2 | `prefetchAll()` 首访后台下载约 26MB | `src/tokenize.ts:86-98` 仅 saveData/2g 守卫;ort-wasm 21.6MB 裸/2.1MB gzip | 只预取 tiktoken 词表;HF 引擎首次选中再懒加载;守卫加 `effectiveType.startsWith('3g')` |
| H3 | 零安全响应头 | 首页响应头无 HSTS/CSP/X-Frame-Options/X-Content-Type-Options/Referrer-Policy/Permissions-Policy | nginx `add_header ... always`(见附录 B-2);CSP 先用 Report-Only 灰度(错误 CSP 会白屏) |
| H4 | 无 canonical/OG/Twitter 卡片 | index.html head 仅 4 个 meta | 与 JSON-LD 同一提交加入;注意带自身 add_header 的 location 不继承 server 级头 |
| H5 | 全站匿名,无作者/组织/联系/仓库链接 | UI 内 0 个 `<a>`(源码验证) | 页脚加 About 块 + 公开仓库链接 + MIT LICENSE(package.json 现为 `private: true`) |
| H6 | 复刻定位无差异化叙事 | README 首行"复刻 linpp2009.com";`i18n.ts:1` 注明中文文案逐字取自原站 | 重写中文文案;明示"inspired by linpp2009, 扩展了 X/Y/Z";用差异化声明(见深潜)替代沉默复制 |

## 中优先级问题(1 个月内)

| # | 问题 | 修复 |
|---|---|---|
| M1 | 标题层级断裂:全局仅 1 个 H1,组件内 H1→H3 跳级(StatsPanel.tsx:18、TokenBreakdown.tsx:43) | "统计/分词明细/新内容区"改 H2 |
| M2 | 无新鲜度信号:models.ts 标注"2026-08 核实"但用户/爬虫不可见 | 页面显示"模型目录更新:2026 年 8 月"+ 带日期 changelog |
| M3 | meta description 过时且仅中文:列 GPT-4o 而默认模型已是 GPT-5.6,缺 Kimi/GLM/MiniMax | 更新为中英双语,补 98 模型声明 |
| M4 | `<html lang="zh-CN">` 硬编码,但运行时默认回退 `en`(App.tsx:9-17) | index.html 改 `lang="en"` 或按语言预渲染路由 |
| M5 | TLS 续期风险:Let's Encrypt 通配符 2026-10-22 到期,HTTP-01 挑战需穿越 GOST 隧道 | 立即端到端演练续期或改 DNS-01;Cloudflare 前置后此问题消失 |
| M6 | 移动端触控目标 <44px、textarea 14px 触发 iOS 自动缩放(App.tsx:130/156/169) | 控件 `py-2.5` 起;textarea `text-base`(16px) |
| M7 | 竞品盘踞(OpenAI 官方、gptforwork、302.ai、火山方舟),"100 模型免费本地"已是及格线 | 主攻长尾:"Kimi K3 token counter""GLM tokenizer online""DeepSeek V4 token计数器""Arabic token counter" |
| M8 | 服务器 nginx/1.29.8 与 Docker 锁定的 1.27-alpine 漂移 | 对齐镜像版本,消除供应链不确定性 |

## 低优先级问题

- robots.txt 落地后加 `Content-Signal: search=yes, ai-retrieval=yes, ai-retrieval=yes` 方向的信号声明(contentsignals.org)
- `content-type: text/html` 缺 `charset=utf-8` 参数
- ko/ar 的 exampleTexts 是真正原创的 3 句 token 科普,却只在点击"生成示例"后出现于 2 种语言——应提升为全语言可见的页首导语
- 5 个子代理均确认:本品类无竞品有 Wikipedia 词条,Reddit/GitHub/SEO 内容才是差异化阵地(不必投入 Wikipedia)

---

## 类别深潜

### AI 可引用性(14/100)
渲染 DOM 中可引用性最高的 5 个文本块平均 42/100,但均为 UI 装饰而非论述:近似误差说明(54.5)、隐私页脚(46.8)、H1+副标题(44.3)、分词引擎注记(37.8)、图例(28.0)。非 JS 爬虫视角仅剩 title + 中文 meta description(≈5/100)。竞品获得 AI 引用的全部途径(tiktokenizer 的 /models 指南页、linpp2009 的每模型落地页)正是本站缺失的说明性内容。**唯一出路:把 0–35% 误差注记扩展为带方法论的实测基准表**——这是全站唯一的原创可引用数据来源。

### 品牌权威(0/100)
全平台缺席:搜索、Reddit、YouTube、GitHub、LinkedIn、Product Hunt 均零结果,唯一入链是自己的 README。"yes-tek"实体污染(三 家无关公司)。竞品参照:tiktokenizer 靠 r/LocalLLaMA 帖子 + 关键词标题 + /models 指南页起量;linpp2009 有 per-model 索引页 + GitHub 作者实体(github.com/cloud26)。行动:公开仓库 → 目录站(alternative.to 等) → Reddit 真实参与。

### 内容 E-E-A-T(30/100)
E 35 / E 30 / A 10 / T 48。库存:可抓取正文≈0;客户端文案每语言约 250 词,其中说明性内容仅约 110 词(图例+引擎注记+隐私页脚)。信任维度是隐形资产:源码验证无分析/广告/追踪脚本、无携带用户文本的网络请求,"文本永不离开设备"是可验证主张。**七个可引用的差异化事实**(全部真实存在但均未发布):98 模型/11 家族含 Kimi K2–K3 与 GLM-5.2;诚实的三档精度体系(原生/HF 社区/近似)带 0–35% 量化披露;Kimi tiktoken.model 自研移植(tokenize.ts:263-298);可验证 100% 本地;10 语言含 RTL 阿语;Docker 自托管(11MB→2.1MB gzip、7.8s→0.39s 实测);SHA-256 词表同一性验证(Kimi K2–K3 共享词表、MiMo 复用 Qwen3 词表)。内容计划(按 GEO 影响排序):①"多少词等于多少 token"换算指南(工具可自产数据,10 语言独家)②19 模型分词器对比表(2026)③方法论与精度页④"什么是一个 token"入门⑤per-model 中心页⑥隐私/架构页⑦FAQ+FAQPage JSON-LD。

### 技术 GEO(34/100)
分项:SSR/JS 依赖 5/100、meta 45、抓取 10、安全头 30、CWV 风险 45、移动 70、URL 结构 95、响应与状态 65。INP/CLS 低风险(小树、200ms 防抖、原生 select);LCP 唯一风险且完全被 TTFB 主导。**单点最优解:整个应用是纯静态的——把 dist/ 部署到 Cloudflare Pages 一举消除 TTFB、证书续期、可用性、响应头四个问题**,GOST 降级为可选源站。

### Schema 结构化数据(5/100)
零标记。已产出完整可用的 `@graph`(Organization + WebApplication + WebPage/FAQPage,8 条 FAQ,全部事实源自 models.ts/tokenize.ts/i18n.ts 逐行核实,无一处虚构)。明确**不做**:HowTo(2023-09 已废弃富结果)、BreadcrumbList(单页无层级,属捏造)、WebSite+SearchAction(无搜索功能)、aggregateRating(不存在,不捏造)。hreflang 现状不可用(UI 语言是 localStorage 客户端切换,无独立 URL);当前最佳实践是 WebApplication 节点的 10 语言 `inLanguage` 数组;未来若做 `/en/`、`/ja/` 路由,每路由独立 canonical + 单值 inLanguage + 互指 hreflang 簇(x-default → 根)。

### 平台优化(15/100)
五平台全部 Critical,共同根因=未索引+不可抓取。现状 AI 推荐格局:英文查询→OpenAI 官方 Tokenizer、gptforwork、gpt-tokenizer.dev、tokencalculator.com(130+ 模型带定价);中文查询→火山方舟、302.AI(同样宣称 100+ 模型免费免注册)、ftools、xyutil。可攻击空档:Kimi/GLM/DeepSeek 深度中文模型覆盖、阿语 RTL、10 语言界面——竞品在这些维度全部缺席。

---

## 本周速赢(Quick Wins)

1. **30 分钟:** `public/` 加入真实 robots.txt + sitemap.xml + llms.txt,nginx 加三个精确匹配 location(附录 B-2/3/4)——消除 C2,恢复爬虫协议
2. **1 小时:** `index.html` 的 `#root` 写入静态 SEO 壳(附录 B-1,React 挂载时自动清空,用户无感)+ canonical + OG/Twitter——非 JS 爬虫首次"看见"本站
3. **10 分钟:** Search Console 域名验证(DNS TXT 已存在!)→ 提交 sitemap;同步 Bing WMT——开始索引时钟(索引通常需数天,越早越好)
4. **1 小时:** 粘贴附录 B-5 的 JSON-LD(替换 4 个 `[REPLACE]` 占位符或删除)——AI 系统获得完整实体与能力描述
5. **半小时:** nginx 安全响应头块(附录 B-2 内含)——HSTS/nosniff/Referrer-Policy 一步到位

## 30 天行动计划

### 第 1 周:技术地基(让站点可被看见)
- [ ] robots.txt / sitemap.xml / llms.txt + nginx location 块上线
- [ ] #root 静态 SEO 壳 + canonical + OG/Twitter + JSON-LD 上线
- [ ] GSC 域名验证 + 提交 sitemap;Bing WMT + IndexNow
- [ ] 安全响应头;CSP Report-Only 灰度
- [ ] 重构 prefetchAll():tiktoken-only 预取,HF 引擎懒加载
- [ ] 公开 GitHub 仓库(MIT LICENSE,README 链接线上地址)

### 第 2 周:内容注入(让站点可被引用)
- [ ] 工具下方静态内容区:H2 问题式标题("一个汉字是多少个 token?")+ 定义段 + 列表
- [ ] "什么是一个 token" 入门(300–400 词,H2 分节)
- [ ] 方法论与精度页:三档引擎体系、0–35% 误差披露与实测、Kimi 移植、SHA-256 去重
- [ ] 98 模型对比表(家族/词表/上下文窗口/每字符 token 率 EN/zh/ja/ar/精度档)
- [ ] FAQ 区块与 FAQPage schema 对齐;修正 H1→H3 跳级;更新 meta description(双语、98 模型)

### 第 3 周:实体建设(让品牌可被发现)
- [ ] r/LocalLLaMA 构建帖(诚实叙事:复刻+差异化扩展)
- [ ] 提交 alternative.to / Product Hunt;GitHub topic: token-counter
- [ ] 页脚 About 块:运营者身份 + 仓库链接 + 隐私声明
- [ ] Organization schema 占位符替换为真实资料
- [ ] 长尾落地页 ×3:/tokenizer/kimi-k3、/tokenizer/glm、/tokenizer/deepseek-v4(真实路由,进 sitemap)

### 第 4 周:性能与度量(让体验配得上可见性)
- [ ] Cloudflare 前置(或 dist/ 迁 Cloudflare Pages),TTFB <600ms
- [ ] TLS 续期演练(DNS-01 或 CF 托管)
- [ ] 移动端:textarea 16px、触控目标 ≥44px
- [ ] GSC 监控索引/展现;PageSpeed 验证 CWV
- [ ] 复测 GEO 得分,规划第二月(per-language 路由 + hreflang)

---

## 附录 A:分析页面

| URL | 标题 | GEO 问题数 |
|---|---|---|
| https://tokenizer.yes-tek.com/ | Token计数器与分词器可视化 \| Token Counter & Tokenizer Visualizer | 6 Critical / 6 High / 8 Medium |

无抓取失败;robots.txt 因不可解析按"允许全部"处理,未发现主动封锁;唯一 URL,无去重需求。
源码核实文件:index.html、src/App.tsx、src/i18n.ts、src/models.ts、src/tokenize.ts、docker/nginx.conf、package.json、README.md。

## 附录 B:可直接使用的修复资产

### B-1. 静态 SEO 壳(写入 index.html 的 #root 内)

```html
<div id="root">
  <h1>AI Token Counter & Tokenizer Visualizer</h1>
  <p id="seo-summary">Free, browser-local token counter for 98 AI models — GPT-5.6, Claude, Gemini, Llama, DeepSeek, GLM, Qwen, Mistral, Kimi K2–K3, MiniMax, MiMo. Shows token, character and word counts with a color-coded per-token breakdown and token IDs.</p>
  <p id="seo-privacy">All tokenization runs locally in your browser — your text never leaves your device. 98 个主流大模型的 Token 计数器与分词器可视化,全部在浏览器本地完成,文本不会上传到任何服务器。</p>
</div>
```

(React 18 `createRoot().render()` 挂载时清空容器,用户无感知。)

### B-2. nginx 修复(docker/nginx.conf)

```nginx
# server{} 顶部 —— 安全响应头(always = 含错误响应)
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
# CSP 先 Report-Only 灰度(需 'unsafe-inline' + wasm-unsafe-evaluation + HF connect-src):
# add_header Content-Security-Policy-Report-Only "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://huggingface.co https://cdn-lfs.huggingface.co; worker-src 'self' blob:; wasm-unsafe-evaluation" always;

# --- 爬虫文件:精确匹配,必须在 SPA 回退之前;文件缺失时显式 404 而非伪装成首页 ---
location = /robots.txt  { default_type text/plain;    add_header Cache-Control "public, max-age=86400"; try_files $uri =404; }
location = /sitemap.xml { default_type application/xml; add_header Cache-Control "public, max-age=86400"; try_files $uri =404; }
location = /llms.txt    { default_type text/plain;    add_header Cache-Control "public, max-age=86400"; try_files $uri =404; }
```

> 注意:带自身 `add_header` 的 location(/assets/、/tokenizers/)**不继承** server 级 add_header,需重复声明安全头。

### B-3. robots.txt(public/robots.txt)

```
# tokenizer.yes-tek.com — AI Token Counter & Tokenizer Visualizer
# All search engines and AI crawlers are welcome.

User-agent: *
Disallow: /tokenizers/

# AI crawlers — explicit allow (documentation of intent)
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-Web
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /
User-agent: CCBot
Allow: /

Sitemap: https://tokenizer.yes-tek.com/sitemap.xml
```

(/tokenizers/ 禁抓:10MB+ 词表是运行时数据,保护家用上行不被爬虫触发大文件下载。)

### B-4. sitemap.xml(public/sitemap.xml)与 llms.txt(public/llms.txt)

sitemap(单 URL——语言是 localStorage 客户端切换、无 URL 信号,列 /en/ /zh/ 会制造重复内容;锚点路由 fragment 不会发给服务器,不得列入):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://tokenizer.yes-tek.com/</loc>
    <lastmod>2026-08-16</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
```

llms.txt(锚点指向 B-1 落地后的新内容区):

```
# Yes-Tek Token Counter & Tokenizer

> Free online AI token counter and tokenizer visualizer that runs entirely in the browser. Counts tokens for 98 models — GPT, Claude, Gemini, GLM, DeepSeek, Qwen, Llama, Kimi — using each model's own tokenizer, with a color-coded token breakdown and token IDs. No sign-up; text is never uploaded to any server.

## Main Tool

- [Token Counter & Tokenizer Visualizer](https://tokenizer.yes-tek.com/): Paste text, pick a model, get exact token count, character count, and word count plus an interactive per-token visualization.

## Accuracy & Methodology

- [Tokenizer accuracy explained](https://tokenizer.yes-tek.com/#accuracy): OpenAI models use native js-tiktoken (exact). Open-weight models (Llama, Qwen, DeepSeek, GLM, Mistral) use their published Hugging Face tokenizers. Models with unpublished tokenizers (Claude 4.7+, Gemini) are approximated with the previous generation and may undercount by 0–35%.

## Privacy

- [Local-first processing](https://tokenizer.yes-tek.com/#privacy): All tokenization runs locally in the user's browser; no text is transmitted to any server.

## Models & Languages

- [Supported models](https://tokenizer.yes-tek.com/#models): 98 tokenizers spanning OpenAI, Anthropic (approximated), Google (approximated), Meta Llama, DeepSeek, Alibaba Qwen, Zhipu GLM, Moonshot Kimi, Mistral, and MiniMax, with an interface in 10 languages including Chinese, English, Japanese, Korean, and Arabic (RTL).

## Optional

- [OpenAI tiktoken](https://github.com/openai/tiktoken): Open-source BPE tokenizer used for exact OpenAI model counts.
- [transformers.js](https://huggingface.co/docs/transformers.js): Library that runs Hugging Face tokenizers in-browser, enabling local processing.
```

### B-5. JSON-LD(index.html head 内静态写入)

完整 `@graph`(Organization + WebApplication + WebPage + FAQPage/8 条 FAQ,已验证语法、无悬空 @id)已落盘本仓库:`geo-assets/schema.jsonld`。要点:

- 事实全部源自代码核实:98 模型/11 家族(models.ts grep 计数)、三档引擎与 Kimi 加载器(tokenize.ts)、隐私声明(i18n footer)、0–35% 误差(noteApprox)、10 语言+RTL(LANGS)、免费无账号(全码无鉴权)
- 4 个 `[REPLACE]` 占位符需真实资料替换:组织名、logo URL、GitHub/LinkedIn 主页、截图 URL——**没有就删行,不得虚构**
- FAQPage 用英文(inLanguage: en)面向国际 LLM 引用;应用节点携带中英双语描述
- 未来加语言路由时:每路由独立 canonical + 单值 inLanguage + 互指 hreflang 簇,不要混合语言 Q&A 节点

### B-6. 其余配套

- index.html head 补:`<link rel="canonical" href="https://tokenizer.yes-tek.com/">` + og:title/og:description/og:url/og:type + twitter:card
- App.tsx:`prefetchAll()` 收窄为 tiktoken 词表;HF 引擎懒加载;守卫加 3g
- 触控目标 `py-2.5`、textarea `text-base`

---

## 数据来源

线上验证(/usr/bin/curl 直测):首页/robots/sitemap/llms 响应、安全头、TLS(LE 通配符 *.yes-tek.com,2026-10-22 到期)、HTTP/2、TTFB 三次采样。
网络调研:Google/Bing site: 查询、Wikipedia API、竞品平台分布(Reddit r/LocalLLaMA、tiktokenizer.com、app.linpp2009.com、302.ai、火山方舟等)。
源码核实:8 个关键文件逐行交叉验证,所有"98 模型/0–35%/本地处理"等声明均有代码出处。
