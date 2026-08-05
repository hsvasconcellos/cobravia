<?php

namespace App\Services;

use Carbon\CarbonInterface;

class TemplateCompiler
{
    public const DEFAULT_TEMPLATE = <<<'HTML'
<!doctype html><html lang="pt-BR"><body style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.55"><h2>Olá, {nome_cliente}!</h2><p>Este é um lembrete sobre <strong>{descricao}</strong>.</p><p><strong>Valor:</strong> {valor}<br><strong>Vencimento:</strong> {data_vencimento}</p>{bloco_pix}<p>Atenciosamente,<br>{nome_empresa}</p></body></html>
HTML;

    public function compile(string $template, array $values): string
    {
        return strtr($template, array_combine(array_map(fn ($key) => '{'.$key.'}', array_keys($values)), array_values($values)));
    }

    public function currency(float|string $amount): string { return 'R$ '.number_format((float) $amount, 2, ',', '.'); }
    public function date(CarbonInterface|string $date): string { return ($date instanceof CarbonInterface ? $date : now()->parse($date))->translatedFormat('d/m/Y'); }
}
