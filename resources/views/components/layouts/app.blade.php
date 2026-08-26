<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{{ $title ?? 'Cobravia' }}</title>@vite(['resources/css/cobravia.css', 'resources/js/app.js'])</head><body><div class="app"><aside><a href="{{ route('dashboard') }}" class="brand"><img src="{{ asset('logo.png') }}" alt="Cobravia"></a><nav><a class="{{ request()->routeIs('dashboard') ? 'active' : '' }}" href="{{ route('dashboard') }}"><i data-lucide="layout-dashboard" aria-hidden="true"></i>Dashboard</a><a class="{{ request()->routeIs('charges.*') ? 'active' : '' }}" href="{{ route('charges.index') }}"><i data-lucide="receipt-text" aria-hidden="true"></i>Cobranças</a><a class="{{ request()->routeIs('clients.*') ? 'active' : '' }}" href="{{ route('clients.index') }}"><i data-lucide="users-round" aria-hidden="true"></i>Clientes</a><a class="{{ request()->routeIs('logs.*') ? 'active' : '' }}" href="{{ route('logs.index') }}"><i data-lucide="mail-check" aria-hidden="true"></i>Logs de envio</a><a class="{{ request()->routeIs('settings.*') ? 'active' : '' }}" href="{{ route('settings.edit') }}"><i data-lucide="settings-2" aria-hidden="true"></i>Configurações</a></nav><div class="reminder"><b><i data-lucide="bell-ring" aria-hidden="true"></i>Motor de lembretes</b><p>Varredura diária às 08:00.</p><form method="post" action="{{ route('reminders.run') }}">@csrf<button>Executar agora</button></form></div></aside><main>@if(session('success'))<div class="flash ok">{{ session('success') }}</div>@endif @if(session('error'))<div class="flash error">{{ session('error') }}</div>@endif @if($errors->any())<div class="flash error">Corrija os campos destacados.</div>@endif {{ $slot }}</main></div><script>
(() => {
    const digits = (value, limit) => value.replace(/\D/g, '').slice(0, limit);
    const formatPhone = (value) => {
        const valueDigits = digits(value, 11);
        if (valueDigits.length < 3) return valueDigits;
        const area = valueDigits.slice(0, 2);
        const rest = valueDigits.slice(2);
        if (rest.length <= 4) return `(${area}) ${rest}`;
        const split = rest.length <= 8 ? 4 : 5;
        return `(${area}) ${rest.slice(0, split)}-${rest.slice(split)}`;
    };
    const formatDocument = (value) => {
        const valueDigits = digits(value, 14);
        if (valueDigits.length <= 11) {
            if (valueDigits.length <= 3) return valueDigits;
            if (valueDigits.length <= 6) return valueDigits.slice(0, 3) + '.' + valueDigits.slice(3);
            if (valueDigits.length <= 9) return valueDigits.slice(0, 3) + '.' + valueDigits.slice(3, 6) + '.' + valueDigits.slice(6);
            return valueDigits.slice(0, 3) + '.' + valueDigits.slice(3, 6) + '.' + valueDigits.slice(6, 9) + '-' + valueDigits.slice(9);
        }
        if (valueDigits.length <= 2) return valueDigits;
        if (valueDigits.length <= 5) return valueDigits.slice(0, 2) + '.' + valueDigits.slice(2);
        if (valueDigits.length <= 8) return valueDigits.slice(0, 2) + '.' + valueDigits.slice(2, 5) + '.' + valueDigits.slice(5);
        if (valueDigits.length <= 12) return valueDigits.slice(0, 2) + '.' + valueDigits.slice(2, 5) + '.' + valueDigits.slice(5, 8) + '/' + valueDigits.slice(8);
        return valueDigits.slice(0, 2) + '.' + valueDigits.slice(2, 5) + '.' + valueDigits.slice(5, 8) + '/' + valueDigits.slice(8, 12) + '-' + valueDigits.slice(12);
    };
    const formatMaskedValue = (type, value) => type === 'phone' ? formatPhone(value) : formatDocument(value);

    document.querySelectorAll('[data-mask-value]').forEach((element) => {
        element.textContent = formatMaskedValue(element.dataset.maskType, element.dataset.maskValue);
    });

    document.querySelectorAll('[data-mask]').forEach((input) => {
        const target = input.dataset.maskTarget ? document.getElementById(input.dataset.maskTarget) : null;
        if (target?.value && !input.value) input.value = target.value;
        const applyMask = () => {
            const raw = input.dataset.mask === 'phone' ? digits(input.value, 11) : digits(input.value, 14);
            input.value = formatMaskedValue(input.dataset.mask, raw);
            if (target) target.value = raw;
        };
        input.addEventListener('input', applyMask);
        input.addEventListener('paste', () => requestAnimationFrame(applyMask));
        applyMask();
    });
})();
</script><script>
(() => {
    const formatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const onlyDigits = (value) => value.replace(/\D/g, '').slice(0, 15);
    const currencyFromCents = (digits) => digits ? formatter.format(Number(digits) / 100) : '';
    const currencyFromRaw = (value) => formatter.format(Number(value || 0));

    document.querySelectorAll('[data-currency-value]').forEach((element) => {
        element.textContent = currencyFromRaw(element.dataset.currencyValue);
    });

    document.querySelectorAll('[data-currency-input]').forEach((input) => {
        const target = document.getElementById(input.dataset.currencyTarget);
        if (!target) return;
        const refresh = () => {
            const cents = onlyDigits(input.value);
            input.value = currencyFromCents(cents);
            target.value = cents ? (Number(cents) / 100).toFixed(2) : '';
        };
        if (target.value) input.value = currencyFromRaw(target.value);
        input.addEventListener('input', refresh);
        input.addEventListener('paste', () => requestAnimationFrame(refresh));
    });
})();
</script></body></html>
