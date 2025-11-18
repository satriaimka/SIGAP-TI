<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ZoomAccountSeeder extends Seeder
{
    public function run(): void
    {
        $zoomAccounts = [
            [
                'name' => 'Akun Zoom 1',
                'email' => 'zoom1@bps-ntb.go.id',
                'account_type' => 'PRO',
                'capacity' => 100,
                'is_active' => true,
                'note' => 'Akun utama untuk meeting rutin',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Akun Zoom 2',
                'email' => 'zoom2@bps-ntb.go.id',
                'account_type' => 'LARGE',
                'capacity' => 500,
                'is_active' => true,
                'note' => 'Akun kapasitas besar',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Akun Zoom 3',
                'email' => 'zoom3@bps-ntb.go.id',
                'account_type' => 'WEBINAR',
                'capacity' => 1000,
                'is_active' => true,
                'note' => 'Akun khusus webinar',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('zoom_accounts')->insert($zoomAccounts);
    }
}
