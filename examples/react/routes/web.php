<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => redirect('/dashboard'));

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard', [
        'user' => Inertia::defer(function () {
            return ['name' => request('who', 'Ada Lovelace')];
        }),
        'statistics' => Inertia::defer(function () {
            usleep(250_000);
            return [
                'activeUsers' => 128,
                'monthlyRevenue' => 9400,
            ];
        }),
    ]);
})->name('dashboard');