# AI Token 计数器与分词器可视化

复刻 [linpp2009.com/token-counter-visualizer](https://app.linpp2009.com/zh/token-counter-visualizer) 的浏览器本地 Token 计数器：约 100 个模型、彩色分词可视化、10 种界面语言（中文、English、日本語、한국어、Español、Français、Deutsch、Português、Русский、العربية——阿语支持 RTL）。语言按浏览器偏好自动选择，切换结果持久化。

**在线地址**：<https://tokenizer.yes-tek.com/>（部署于本机 Docker 容器，经 GOST 反向隧道对外发布；本机直访 <http://localhost:8080>）

## 运行

```bash
npm install
npm run dev      # 开发
npm run build    # 构建（输出 dist/）
```

## Docker 部署（一键）

```bash
docker compose up -d --build        # http://localhost:8080
# 或不用 compose：
docker build -t token-counter .
docker run -d -p 8080:80 token-counter
```

- 多阶段构建（node:22-alpine 构建 → nginx:1.27-alpine 托管），镜像约 90MB
- nginx 已配置：gzip 压缩（11MB 词表压到约 2.1MB）、hash 资产永久缓存、
  `/tokenizers/` 缓存一天、`index.html` 不缓存、SPA 回退
- **自托管词表**：构建前先 `node --no-warnings scripts/download-tokenizers.mjs [仓库]`，
  已下载的词表会被打进镜像（`.gitignore` 忽略它但不影响 Docker 构建）；
  未下载的模型运行时自动回退 Hugging Face CDN
- 部署到 x86 服务器（本机是 Apple Silicon 时）：`docker buildx build --platform linux/amd64 .`

## 分词引擎

| 引擎 | 覆盖 | 来源 |
|---|---|---|
| js-tiktoken | GPT-4o / 4 / 3.5 / 3（原生，最准确） | 本地打包词表，按需懒加载 |
| transformers.js | Claude / Llama / DeepSeek / GLM / Mistral / Gemini(Gemma 近似) / Qwen / MiniMax / MiMo / GPT-OSS | Hugging Face 社区 tokenizer |
| 自研加载器 | Kimi K2–K3 | Moonshot 的 `tiktoken.model` 转 js-tiktoken 格式 |

## 首次加载慢的应对

1. **页面打开即预取默认模型**（GPT-4o）——用户输入时立即可用
2. **下拉悬停 350ms 预取**该模型的 tokenizer——选中和加载几乎同步完成
3. **加载时不白屏**：保留旧结果（半透明）+ 显示下载进度（`xx%（x.x / x.x MB）`）
4. **浏览器缓存**：transformers.js 使用 Cache API，第二次访问秒开
5. **可选自托管**（推荐生产部署）：把 tokenizer 全部下载到 `public/tokenizers/`，
   从自己的域名分发——CDN 速度、无 huggingface.co 依赖（国内可达）：

   ```bash
   node --no-warnings scripts/download-tokenizers.mjs          # 全部（约 300MB）
   node --no-warnings scripts/download-tokenizers.mjs Qwen/Qwen3-32B   # 指定仓库
   ```

   脚本会写 `MANIFEST.json`；运行时清单内的仓库走同源路径，其余自动回退 HF hub。
   实测对比：11.4MB 的 Qwen3-0.6B 从 HF 7.8s → 自托管 0.39s。

## 测试

```bash
node --no-warnings scripts/test-engine.mjs <模型ID>   # 单个模型加载+分词
node --no-warnings scripts/list-engines.mjs           # 47 个唯一引擎清单
```
