<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class ClientController extends Controller
{
    public function index(Request $request): View
    {
        $search = $request->string('search')->value();
        $clients = Client::withCount('charges')
            ->when($search, fn ($query) => $query->where(fn ($query) => $query->whereLike('name', "%{$search}%")->orWhereLike('email', "%{$search}%")))
            ->latest()
            ->get();

        if ($request->string('fragment')->value() === 'client-list') {
            return view('components.client-list', compact('clients', 'search'));
        }

        return view('clients.index', compact('clients', 'search'));
    }
    public function store(Request $request): RedirectResponse { Client::create($this->validated($request)); return back()->with('success', 'Cliente cadastrado com sucesso.'); }
    public function update(Request $request, Client $client): RedirectResponse { $client->update($this->validated($request)); return back()->with('success', 'Cliente atualizado com sucesso.'); }
    public function destroy(Client $client): RedirectResponse { $client->delete(); return back()->with('success', 'Cliente e cobranças associadas removidos.'); }
    private function validated(Request $request): array
    {
        $request->merge([
            'phone' => $this->digits($request->input('phone')),
            'document' => $this->digits($request->input('document')),
        ]);

        return $request->validate(['name' => ['required','string','min:2','max:255'], 'email' => ['required','email','max:255'], 'phone' => ['nullable','string','max:50'], 'document' => ['nullable','string','max:50'], 'notes' => ['nullable','string','max:3000']]);
    }

    private function digits(?string $value): ?string
    {
        return $value === null ? null : preg_replace('/\D+/', '', $value);
    }
}
