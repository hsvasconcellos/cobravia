# syntax=docker/dockerfile:1

FROM node:22-alpine AS frontend
WORKDIR /var/www/html
COPY package.json ./
RUN npm install --ignore-scripts
COPY . .
RUN npm run build

FROM php:8.4-fpm-alpine AS app
WORKDIR /var/www/html
RUN docker-php-ext-install pdo_mysql
COPY --from=composer/composer:2-bin /composer /usr/bin/composer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts
COPY . .
COPY --from=frontend /var/www/html/public/build ./public/build
RUN composer dump-autoload --no-dev --optimize --classmap-authoritative \
    && php artisan package:discover --ansi \
    && mkdir -p storage/app/public storage/framework/cache storage/framework/sessions storage/framework/views storage/logs \
    && chown -R www-data:www-data storage bootstrap/cache
COPY docker/entrypoint.sh /usr/local/bin/cobravia-entrypoint
RUN chmod +x /usr/local/bin/cobravia-entrypoint
ENTRYPOINT ["cobravia-entrypoint"]
CMD ["php-fpm"]

FROM app AS test
RUN apk add --no-cache sqlite-dev \
    && docker-php-ext-install pdo_sqlite \
    && composer install --no-interaction --prefer-dist --optimize-autoloader

FROM nginx:1.27-alpine AS web
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=app /var/www/html/public /var/www/html/public
