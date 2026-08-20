# Cobravia

## Ambiente Docker

O ambiente não depende de Laragon, PHP, Node ou MySQL instalados na máquina. É necessário apenas Docker Desktop/Engine com Compose.

Na primeira utilização, gere a configuração local e suba os serviços:

```bash
docker compose --profile setup run --rm setup
docker compose up --build -d
```

Em instalações que disponibilizam o Compose como comando separado, substitua `docker compose` por `docker-compose`. A aplicação fica disponível em `http://localhost:8080`.

O arquivo `.env.docker` é criado uma única vez, com `APP_KEY` e senhas do MySQL exclusivas da máquina. Ele não é versionado: preserve-o enquanto quiser acessar o volume de dados local.

As migrations são aplicadas automaticamente antes da aplicação e do scheduler iniciarem. Os lembretes diários são executados pelo serviço `scheduler`, sem cron no host.

### Desenvolvimento com hot reload

Use o compose de desenvolvimento para montar o código local e iniciar o Vite:

```bash
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

Na primeira subida ele instala Composer e npm em volumes Docker. O Vite fica em `http://localhost:5173`; o sistema permanece em `http://localhost:8080`.

### Dados e manutenção

Cada máquina possui volumes Docker independentes (`mysql_data` e `app_storage`). Para ver o estado dos serviços:

```bash
docker compose ps
docker compose logs -f web app scheduler
```

Para executar testes dentro da imagem:

```bash
docker compose --profile test run --rm test
```

Para parar sem apagar dados:

```bash
docker compose down
```

Para transferir dados entre máquinas, exporte e importe explicitamente o banco. Nunca remova volumes (`docker compose down -v`) sem um backup.

Sistema de gestão de cobranças, lembretes por e-mail e links de WhatsApp, migrado para PHP 8.3+ e Laravel 13.

## Configuração

1. Ajuste o MySQL em `.env` (`DB_DATABASE=cobravia` é o padrão local).
2. Execute `php artisan migrate --force`.
3. Sirva localmente com `php artisan serve`.

## E-mail e lembretes

Configure SMTP ou Resend em `/configuracoes`. As senhas e chaves são cifradas antes de serem gravadas e não são devolvidas à tela depois de salvas.

O processamento automático roda às 08:00, `America/Sao_Paulo`. Em Linux, configure o cron:

```cron
* * * * * cd /caminho/do/cobravia && php artisan schedule:run >> /dev/null 2>&1
```

Também é possível disparar uma varredura manualmente pelo menu lateral ou via `php artisan cobravia:process-reminders`.

## Verificação

```bash
php artisan test
php artisan route:list
```
