<?php

namespace App\Http\Controllers;

use App\Models\Charge;
use App\Models\Client;
use App\Models\EmailSetting;
use App\Services\NotificationMailer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ChargeController extends Controller
{
    public function index(Request $request): View
    {
        $search = $request->string('search')->value();
        $charges = Charge::with('client')
            ->when($search, fn ($query) => $query->where(fn ($query) => $query->whereLike('description', "%{$search}%")->orWhereHas('client', fn ($query) => $query->whereLike('name', "%{$search}%"))))
            ->orderBy('due_date')
            ->get();
        $settings = EmailSetting::find('default');
        $senderName = $settings?->sender_name ?? EmailSetting::defaults()['sender_name'];
        $pixKey = $settings?->pix_key;

        if ($request->string('fragment')->value() === 'charge-table') {
            return view('components.charge-table', compact('charges', 'search', 'senderName', 'pixKey'));
        }

        return view('charges.index', ['charges' => $charges, 'clients' => Client::orderBy('name')->get(), 'search' => $search, 'senderName' => $senderName, 'pixKey' => $pixKey]);
    }
    public function store(Request $request): RedirectResponse { Charge::create($this->validated($request)); return back()->with('success', 'Cobrança cadastrada com sucesso.'); }
    public function update(Request $request, Charge $charge): RedirectResponse { $data = $this->validated($request, false); $data['paid_at'] = $data['status'] === 'PAID' ? ($charge->paid_at ?? now()) : null; $charge->update($data); return back()->with('success', 'Cobrança atualizada.'); }
    public function toggle(Charge $charge): RedirectResponse { $paid = $charge->status !== 'PAID'; $charge->update(['status' => $paid ? 'PAID' : 'PENDING', 'paid_at' => $paid ? now() : null]); return back()->with('success', $paid ? 'Cobrança marcada como paga.' : 'Cobrança reaberta.'); }
    public function destroy(Charge $charge): RedirectResponse { $charge->delete(); return back()->with('success', 'Cobrança removida.'); }
    public function send(Charge $charge, NotificationMailer $mailer): RedirectResponse { $result = $mailer->send($charge, 'MANUAL'); return back()->with($result['success'] ? 'success' : 'error', $result['success'] ? 'E-mail enviado com sucesso.' : 'Falha ao enviar: '.$result['error']); }
    private function validated(Request $request, bool $includeReminders = true): array
    {
        $rules = ['client_id' => ['required','exists:clients,id'], 'description' => ['required','string','min:2','max:255'], 'amount' => ['required','numeric','gt:0'], 'due_date' => ['required','date'], 'status' => ['required','in:'.implode(',', Charge::STATUSES)]];
        if ($includeReminders) $rules += ['reminder_days_before' => ['required','integer','min:0','max:365'], 'remind_on_due_date' => ['nullable','boolean'], 'reminder_days_after' => ['required','integer','min:0','max:365']];
        $data = $request->validate($rules);
        if ($includeReminders) $data['remind_on_due_date'] = $request->boolean('remind_on_due_date');
        return $data;
    }
}
