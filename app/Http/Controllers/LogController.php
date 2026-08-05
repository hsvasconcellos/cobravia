<?php

namespace App\Http\Controllers;

use App\Models\NotificationLog;
use Illuminate\View\View;

class LogController extends Controller
{
    public function index(): View { return view('logs.index', ['logs' => NotificationLog::with('charge')->latest('sent_at')->limit(100)->get()]); }
}
