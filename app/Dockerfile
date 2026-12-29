FROM node:24-bookworm-slim
WORKDIR /opt/nadir
ENV NODE_ENV=production PORT=8080
COPY server/package*.json ./server/
RUN npm ci --prefix server --omit=dev --ignore-scripts --no-audit --no-fund
COPY assets ./assets
COPY server ./server
COPY config.json engine.js traversal.js loot.js missions.js ./
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:'+process.env.PORT+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server/cloud.cjs"]
