<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'super_admin',
                'description' => 'Pengelola sistem utama',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'admin_layanan',
                'description' => 'Pengelola tiket layanan',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'admin_penyedia',
                'description' => 'Pengelola WO & Kartu Kendali',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'teknisi',
                'description' => 'Pelaksana perbaikan',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'pegawai',
                'description' => 'Pemohon layanan',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('roles')->insert($roles);
    }
}
