<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BmnMasterSeeder extends Seeder
{
    public function run(): void
    {
        $bmnData = [
            [
                'kode_barang' => '3100102001',
                'nup' => '244',
                'nama_barang' => 'PC Unit',
                'merk' => 'ThinkCentre M720t',
                'tipe_barang' => 'PC',
                'ruangan' => 'Ruang Statistik Sosial',
                'kondisi' => 'Baik',
                'status_operasional' => 'Aktif',
                'sisa_umur_semester' => 12,
            ],
            [
                'kode_barang' => '3100102002',
                'nup' => '245',
                'nama_barang' => 'Laptop',
                'merk' => 'Lenovo ThinkPad T14',
                'tipe_barang' => 'Laptop',
                'ruangan' => 'Ruang Distribusi',
                'kondisi' => 'Baik',
                'status_operasional' => 'Aktif',
                'sisa_umur_semester' => 18,
            ],
            [
                'kode_barang' => '3100103001',
                'nup' => '100',
                'nama_barang' => 'Printer Laser',
                'merk' => 'HP LaserJet Pro',
                'tipe_barang' => 'Printer',
                'ruangan' => 'Ruang TU',
                'kondisi' => 'Baik',
                'status_operasional' => 'Aktif',
                'sisa_umur_semester' => 10,
            ],
        ];

        DB::table('bmn_master')->insert($bmnData);
    }
}
