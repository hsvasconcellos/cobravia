<?php

namespace App\Http\Controllers;

use App\Models\EmailSetting;
use App\Services\TemplateCompiler;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class SettingsController extends Controller
{
    public function edit(): View { return view('settings.edit', ['setting' => EmailSetting::firstOrCreate(['id' => 'default'], EmailSetting::defaults()), 'defaultTemplate' => TemplateCompiler::DEFAULT_TEMPLATE]); }
    public function update(Request $request): RedirectResponse
    {
        $setting = EmailSetting::firstOrCreate(['id' => 'default'], EmailSetting::defaults());
        $data = $request->validate(['provider' => ['required','in:smtp,resend'], 'sender_name' => ['required','string','min:2','max:255'], 'sender_email' => ['required','email'], 'pix_key' => ['nullable','string','max:255'], 'smtp_host' => ['nullable','string','max:255'], 'smtp_port' => ['nullable','integer','between:1,65535'], 'smtp_user' => ['nullable','string','max:255'], 'smtp_pass' => ['nullable','string','max:1000'], 'smtp_secure' => ['nullable','boolean'], 'resend_api_key' => ['nullable','string','max:1000'], 'subject_before' => ['required','string','max:255'], 'subject_due' => ['required','string','max:255'], 'subject_after' => ['required','string','max:255'], 'template_html' => ['nullable','string']]);
        $data['smtp_secure'] = $request->boolean('smtp_secure');
        foreach (['smtp_pass', 'resend_api_key'] as $secret) if (blank($data[$secret] ?? null)) unset($data[$secret]);
        $setting->update($data);
        return back()->with('success', 'Configurações salvas com segurança.');
    }
}
