<?php

namespace App\Http\Controllers;

use App\Models\Charge;
use App\Models\Client;
use App\Models\EmailSetting;
use App\Services\ReminderProcessor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(Request $request): View
    {
        $status = $request->string('status', 'ALL')->value();
        $charges = Charge::with('client')->when($status !== 'ALL', fn ($query) => $query->where('status', $status))->orderBy('due_date')->get();
        $settings = EmailSetting::find('default');
        return view('dashboard', ['charges' => $charges, 'clients' => Client::orderBy('name')->get(), 'status' => $status, 'totalPending' => Charge::whereIn('status', ['PENDING', 'OVERDUE'])->sum('amount'), 'totalPaid' => Charge::where('status', 'PAID')->sum('amount'), 'overdueCount' => Charge::where('status', 'OVERDUE')->count(), 'clientCount' => Client::count(), 'senderName' => $settings?->sender_name ?? EmailSetting::defaults()['sender_name'], 'pixKey' => $settings?->pix_key]);
    }
    public function runReminders(ReminderProcessor $processor): RedirectResponse { $result = $processor->process(); return back()->with('success', "Varredura concluída: {$result['processed']} cobranças analisadas e {$result['sent']} e-mails enviados."); }
}
