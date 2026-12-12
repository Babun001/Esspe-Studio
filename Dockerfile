# syntax=docker/dockerfile:1

############################
# Stage 1: build the React app
############################
FROM node:22-alpine AS web
WORKDIR /web
# CHANGE the folder name below if yours differs (3 places)
COPY esspesoft-studio-frontend/package.json esspesoft-studio-frontend/package-lock.json ./
RUN npm ci
COPY esspesoft-studio-frontend/ ./
RUN npx vite build --outDir /web/dist --emptyOutDir

############################
# Stage 2: Laravel + PHP
############################
FROM php:8.5-cli

ADD --chmod=0755 https://github.com/mlocati/docker-php-extension-installer/releases/latest/download/install-php-extensions /usr/local/bin/
RUN install-php-extensions gd zip mbstring

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# PHP limits for uploads and PDF generation
RUN { \
      echo "upload_max_filesize=20M"; \
      echo "post_max_size=25M"; \
      echo "memory_limit=256M"; \
      echo "max_execution_time=90"; \
    } > /usr/local/etc/php/conf.d/studio.ini

WORKDIR /app

COPY Esspe-studio-backend/composer.json Esspe-studio-backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

COPY Esspe-studio-backend/ ./
COPY --from=web /web/dist ./public/studio

RUN composer dump-autoload --optimize --no-dev --no-interaction \
 && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/app/tmp storage/logs bootstrap/cache \
 && chmod -R 777 storage bootstrap/cache

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    PHP_CLI_SERVER_WORKERS=2

EXPOSE 10000

CMD ["sh", "-c", "cd public && php -S 0.0.0.0:${PORT:-10000} ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php"]