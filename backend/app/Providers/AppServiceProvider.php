<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Ticket;
use App\Models\WorkOrder;
use App\Models\ZoomBooking;
use App\Observers\TicketObserver;
use App\Observers\WorkOrderObserver;
use App\Observers\ZoomBookingObserver;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Register model observers
        Ticket::observe(TicketObserver::class);
        WorkOrder::observe(WorkOrderObserver::class);
        ZoomBooking::observe(ZoomBookingObserver::class);
    }
}
