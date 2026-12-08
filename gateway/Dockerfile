FROM nginx:1.27-alpine
ENV AUTH_URL=http://auth-service:4001 WELLNESS_URL=http://wellness-service:4002 PRODUCTIVITY_URL=http://productivity-service:4003 NOTIFICATION_URL=http://notification-service:4004
COPY proxy.conf /etc/nginx/proxy.conf
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
