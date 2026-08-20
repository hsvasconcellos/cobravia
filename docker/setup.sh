#!/bin/sh
set -eu

env_file=".env.docker"
template=".env.docker.example"

if [ -f "$env_file" ]; then
    echo "$env_file already exists; keeping its current credentials."
    exit 0
fi

if [ ! -f "$template" ]; then
    echo "Missing $template." >&2
    exit 1
fi

cp "$template" "$env_file"
app_key="base64:$(php -r 'echo base64_encode(random_bytes(32));')"
db_password="$(php -r 'echo bin2hex(random_bytes(16));')"
root_password="$(php -r 'echo bin2hex(random_bytes(20));')"

sed -i "s|^APP_KEY=.*|APP_KEY=$app_key|" "$env_file"
sed -i "s|^DB_PASSWORD=.*|DB_PASSWORD=$db_password|" "$env_file"
sed -i "s|^MYSQL_PASSWORD=.*|MYSQL_PASSWORD=$db_password|" "$env_file"
sed -i "s|^MYSQL_ROOT_PASSWORD=.*|MYSQL_ROOT_PASSWORD=$root_password|" "$env_file"

echo "Created $env_file with a unique application key and database credentials."
