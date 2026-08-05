# Cobravia (Laravel)

Sistema de gestão de cobranças, lembretes por e-mail e links de WhatsApp, migrado para PHP 8.3+ e Laravel 13.

## Configuração

1. Ajuste o MySQL em `.env` (`DB_DATABASE=cobravia` é o padrão local).
2. Execute `php artisan migrate --force`.
3. Para importar o sistema anterior, execute uma única vez `php artisan cobravia:import-legacy`.
4. Sirva localmente com `php artisan serve`.

O SQLite original e o projeto Next.js estão em `legacy-nextjs/` apenas como referência de migração.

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
