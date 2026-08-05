<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('cobravia:process-reminders')->dailyAt('08:00')->timezone('America/Sao_Paulo')->withoutOverlapping();
