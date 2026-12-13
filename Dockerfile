FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html

# La imagen oficial de nginx procesa /etc/nginx/templates/*.template con
# envsubst al arrancar, sustituyendo ${BACKEND_URL} por la URL del backend.
COPY nginx.conf /etc/nginx/templates/default.conf.template
ARG BACKEND_URL=https://render-springboot-0adh.onrender.com
ENV BACKEND_URL=$BACKEND_URL

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
