<?php

use App\Http\Controllers\ChargeController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LogController;
use App\Http\Controllers\SettingsController;
use Illuminate\Support\Facades\Route;

Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
Route::post('/lembretes/processar', [DashboardController::class, 'runReminders'])->name('reminders.run');
Route::resource('clientes', ClientController::class)->only(['index', 'store', 'update', 'destroy'])->names('clients')->parameters(['clientes' => 'client']);
Route::resource('cobrancas', ChargeController::class)->only(['index', 'store', 'update', 'destroy'])->names('charges')->parameters(['cobrancas' => 'charge']);
Route::post('/cobrancas/{charge}/alternar-status', [ChargeController::class, 'toggle'])->name('charges.toggle');
Route::post('/cobrancas/{charge}/enviar-email', [ChargeController::class, 'send'])->name('charges.send');
Route::get('/logs', [LogController::class, 'index'])->name('logs.index');
Route::get('/configuracoes', [SettingsController::class, 'edit'])->name('settings.edit');
Route::put('/configuracoes', [SettingsController::class, 'update'])->name('settings.update');
