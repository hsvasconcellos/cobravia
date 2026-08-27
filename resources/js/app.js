import '../css/cobravia-responsive.css';
import { createIcons, icons } from 'lucide';

document.addEventListener('DOMContentLoaded', () => {
    createIcons({ icons });

    const openModal = (modal, { trigger, focusTarget } = {}) => {
        if (!modal) return;
        modal._trigger = trigger ?? document.activeElement;
        modal.hidden = false;
        document.body.classList.add('modal-open');
        (focusTarget ?? modal.querySelector('input, select, textarea, button'))?.focus();
    };
    const closeModal = (modal) => {
        if (!modal) return;
        modal.hidden = true;
        if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.classList.remove('modal-open');
        modal._trigger?.focus();
    };
    const setValue = (form, name, value) => {
        const input = form.querySelector(`[name="${name}"]`);
        if (input) input.value = value ?? '';
    };
    const populateClientEditModal = (button) => {
        const modal = document.getElementById('client-edit-modal');
        const form = modal?.querySelector('form');
        if (!modal || !form) return;

        form.action = button.dataset.clientUpdateUrl;
        setValue(form, 'editing_client_id', button.dataset.clientId);
        modal.querySelector('[data-client-modal-description]').textContent = `Atualize os dados de ${button.dataset.clientName}.`;

        if (!modal.dataset.preserveOld) {
            setValue(form, 'name', button.dataset.clientName);
            setValue(form, 'email', button.dataset.clientEmail);
            setValue(form, 'phone', button.dataset.clientPhone);
            setValue(form, 'document', button.dataset.clientDocument);
            setValue(form, 'notes', button.dataset.clientNotes);

            form.querySelectorAll('[data-mask]').forEach((input) => {
                const raw = input.dataset.mask === 'phone' ? button.dataset.clientPhone : button.dataset.clientDocument;
                input.value = raw ?? '';
                input.dispatchEvent(new Event('input', { bubbles: true }));
            });
        }

        openModal(modal);
    };
    const setupCreateFocus = (selector) => document.querySelectorAll(selector).forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            const card = document.getElementById('novo');
            const firstField = card?.querySelector('input:not([type="hidden"]), textarea, select');
            if (!card || !firstField) return;

            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            card.classList.remove('is-highlighted');
            void card.offsetWidth;
            card.classList.add('is-highlighted');
            window.setTimeout(() => {
                firstField.focus({ preventScroll: true });
            }, reduceMotion ? 0 : 400);
            window.setTimeout(() => card.classList.remove('is-highlighted'), 2200);
        });
    });
    setupCreateFocus('[data-focus-client-create], [data-focus-charge-create]');

    const hydrateSearchResults = (root) => {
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
                if (valueDigits.length <= 6) return `${valueDigits.slice(0, 3)}.${valueDigits.slice(3)}`;
                if (valueDigits.length <= 9) return `${valueDigits.slice(0, 3)}.${valueDigits.slice(3, 6)}.${valueDigits.slice(6)}`;
                return `${valueDigits.slice(0, 3)}.${valueDigits.slice(3, 6)}.${valueDigits.slice(6, 9)}-${valueDigits.slice(9)}`;
            }
            if (valueDigits.length <= 2) return valueDigits;
            if (valueDigits.length <= 5) return `${valueDigits.slice(0, 2)}.${valueDigits.slice(2)}`;
            if (valueDigits.length <= 8) return `${valueDigits.slice(0, 2)}.${valueDigits.slice(2, 5)}.${valueDigits.slice(5)}`;
            if (valueDigits.length <= 12) return `${valueDigits.slice(0, 2)}.${valueDigits.slice(2, 5)}.${valueDigits.slice(5, 8)}/${valueDigits.slice(8)}`;
            return `${valueDigits.slice(0, 2)}.${valueDigits.slice(2, 5)}.${valueDigits.slice(5, 8)}/${valueDigits.slice(8, 12)}-${valueDigits.slice(12)}`;
        };
        const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

        root.querySelectorAll('[data-mask-value]').forEach((element) => {
            element.textContent = element.dataset.maskType === 'phone'
                ? formatPhone(element.dataset.maskValue)
                : formatDocument(element.dataset.maskValue);
        });
        root.querySelectorAll('[data-currency-value]').forEach((element) => {
            element.textContent = currency.format(Number(element.dataset.currencyValue || 0));
        });
        createIcons({ icons });
    };

    const setupDynamicSearch = (form) => {
        const input = form.querySelector('input[name="search"]');
        const clear = form.querySelector('[data-search-clear]');
        const card = form.closest('.card');
        if (!input || !card) return;

        let timeout;
        let controller;
        let requestVersion = 0;
        const updateClearAction = (search) => {
            if (clear) clear.hidden = !search;
        };
        const search = async (value) => {
            const query = value.trim();
            const version = ++requestVersion;
            controller?.abort();
            controller = new AbortController();

            const url = new URL(form.action, window.location.origin);
            if (query) url.searchParams.set('search', query);
            url.searchParams.set('fragment', form.dataset.searchFragment);
            form.classList.add('is-searching');
            form.setAttribute('aria-busy', 'true');

            try {
                const response = await fetch(url, {
                    headers: { Accept: 'text/html', 'X-Requested-With': 'XMLHttpRequest' },
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error('Não foi possível atualizar a busca.');
                const template = document.createElement('template');
                template.innerHTML = await response.text();
                const replacement = template.content.querySelector('[data-search-results]');
                const current = card.querySelector('[data-search-results]');
                if (!replacement || !current || version !== requestVersion) return;

                current.replaceWith(replacement);
                card.classList.toggle('is-empty', !query && Boolean(replacement.querySelector('.empty-state')));
                updateClearAction(query);
                hydrateSearchResults(replacement);

                const pageUrl = new URL(form.action, window.location.origin);
                if (query) pageUrl.searchParams.set('search', query);
                window.history.replaceState({}, '', `${pageUrl.pathname}${pageUrl.search}`);
            } catch (error) {
                if (error.name !== 'AbortError') console.error(error);
            } finally {
                if (version === requestVersion) {
                    form.classList.remove('is-searching');
                    form.removeAttribute('aria-busy');
                }
            }
        };
        const scheduleSearch = () => {
            window.clearTimeout(timeout);
            timeout = window.setTimeout(() => search(input.value), 250);
        };

        input.addEventListener('input', scheduleSearch);
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            window.clearTimeout(timeout);
            search(input.value);
        });
        clear?.addEventListener('click', (event) => {
            event.preventDefault();
            input.value = '';
            input.focus();
            window.clearTimeout(timeout);
            search('');
        });
    };
    document.querySelectorAll('[data-dynamic-search]').forEach(setupDynamicSearch);

    const dismissToast = (toast) => {
        toast.classList.add('is-leaving');
        window.setTimeout(() => toast.remove(), 180);
    };
    const toastRegion = document.createElement('div');
    toastRegion.className = 'toast-region';
    toastRegion.setAttribute('aria-live', 'polite');
    toastRegion.setAttribute('aria-atomic', 'true');
    document.body.append(toastRegion);
    document.querySelectorAll('.flash').forEach((flash) => {
        const isError = flash.classList.contains('error');
        flash.classList.add('toast', isError ? 'toast-error' : 'toast-success');
        flash.setAttribute('role', isError ? 'alert' : 'status');
        flash.insertAdjacentHTML('afterbegin', `<i data-lucide="${isError ? 'circle-alert' : 'circle-check'}" aria-hidden="true"></i>`);
        flash.insertAdjacentHTML('beforeend', '<button type="button" class="toast-close" aria-label="Fechar mensagem">×</button>');
        toastRegion.append(flash);
        flash.querySelector('.toast-close').addEventListener('click', () => dismissToast(flash));
        if (!isError) window.setTimeout(() => dismissToast(flash), 5000);
    });
    if (toastRegion.children.length) createIcons({ icons });

    const confirmationModal = document.createElement('div');
    confirmationModal.className = 'modal-backdrop';
    confirmationModal.id = 'confirmation-modal';
    confirmationModal.setAttribute('role', 'dialog');
    confirmationModal.setAttribute('aria-modal', 'true');
    confirmationModal.setAttribute('aria-labelledby', 'confirmation-modal-title');
    confirmationModal.hidden = true;
    confirmationModal.innerHTML = `
        <div class="modal-panel confirmation-modal">
            <div class="confirmation-icon" aria-hidden="true"><i data-lucide="triangle-alert"></i></div>
            <h2 id="confirmation-modal-title"></h2>
            <p data-confirmation-message></p>
            <div class="modal-actions">
                <button class="button light" type="button" data-confirm-cancel>Cancelar</button>
                <button class="button danger-button" type="button" data-confirm-accept></button>
            </div>
        </div>`;
    document.body.append(confirmationModal);
    createIcons({ icons });

    let pendingConfirmationForm = null;
    const cancelConfirmation = () => {
        pendingConfirmationForm = null;
        closeModal(confirmationModal);
    };
    confirmationModal.querySelector('[data-confirm-cancel]').addEventListener('click', cancelConfirmation);
    confirmationModal.querySelector('[data-confirm-accept]').addEventListener('click', () => {
        if (!pendingConfirmationForm) return;
        const form = pendingConfirmationForm;
        pendingConfirmationForm = null;
        closeModal(confirmationModal);
        form.dataset.confirmed = 'true';
        form.requestSubmit();
    });
    document.addEventListener('submit', (event) => {
        const form = event.target.closest('form[data-confirm-title]');
        if (!form) return;
        if (form.dataset.confirmed === 'true') {
            delete form.dataset.confirmed;
            return;
        }
        event.preventDefault();
        pendingConfirmationForm = form;
        confirmationModal.querySelector('#confirmation-modal-title').textContent = form.dataset.confirmTitle;
        confirmationModal.querySelector('[data-confirmation-message]').textContent = form.dataset.confirmMessage;
        confirmationModal.querySelector('[data-confirm-accept]').textContent = form.dataset.confirmAction ?? 'Confirmar';
        openModal(confirmationModal, {
            trigger: event.submitter ?? form.querySelector('button'),
            focusTarget: confirmationModal.querySelector('[data-confirm-cancel]'),
        });
    });

    document.querySelectorAll('[data-modal-open]').forEach((button) => {
        button.addEventListener('click', () => openModal(document.getElementById(button.dataset.modalOpen), { trigger: button }));
    });
    document.querySelectorAll('[data-modal-close]').forEach((button) => {
        button.addEventListener('click', () => closeModal(button.closest('.modal-backdrop')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((modal) => {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                if (modal === confirmationModal) pendingConfirmationForm = null;
                closeModal(modal);
            }
        });
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            if (confirmationModal.hidden === false) pendingConfirmationForm = null;
            document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(closeModal);
        }
        if (event.key === 'Tab') {
            const modal = document.querySelector('.modal-backdrop:not([hidden])');
            if (!modal) return;
            const focusable = [...modal.querySelectorAll('button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])')]
                .filter((element) => !element.disabled);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable.at(-1);
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-client-edit]');
        if (button) populateClientEditModal(button);
    });
    document.querySelectorAll('[data-modal-open-on-load]').forEach((element) => {
        openModal(document.getElementById(element.dataset.modalOpenOnLoad));
    });
    document.querySelectorAll('[data-client-edit-on-load]').forEach((element) => {
        populateClientEditModal(element);
    });
});
