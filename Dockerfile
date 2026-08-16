# ---------- 构建阶段：Vite 产出静态文件 ----------
FROM node:22-alpine AS build
WORKDIR /app

# 先装依赖，充分利用层缓存
COPY package.json package-lock.json ./
RUN npm ci

# 源码 + public/tokenizers（若本地已下载，会被一并打进镜像实现自托管；
# 不存在则运行时自动回退 Hugging Face CDN，构建不受影响）
COPY . .
RUN npm run build

# ---------- 运行阶段：nginx 托管 ----------
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
