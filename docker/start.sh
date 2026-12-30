#!/bin/sh
set -e

PORT="${PORT:-10000}"

sed -ri -e "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -ri -e "s/:80>/:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

if [ -z "${APP_KEY:-}" ]; then
  export APP_KEY="$(php -r 'echo "base64:".base64_encode(random_bytes(32));')"
fi

if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
  mkdir -p /var/www/html/database
  touch /var/www/html/database/database.sqlite
  chown -R www-data:www-data /var/www/html/database
fi

php artisan config:clear --ansi
php artisan migrate --force --ansi

PROJECT_COUNT=$(php -r "require 'vendor/autoload.php'; \$app = require 'bootstrap/app.php'; \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo \App\Models\Project::count();" 2>/dev/null || echo "0")
if [ "$PROJECT_COUNT" = "0" ]; then
  php artisan db:seed --class=ProjectSeeder --force --ansi
fi

php artisan config:cache --ansi
php artisan route:cache --ansi
php artisan view:cache --ansi

mkdir -p /var/www/html/public/uploads/properties
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache /var/www/html/public/uploads

exec apache2-foreground
