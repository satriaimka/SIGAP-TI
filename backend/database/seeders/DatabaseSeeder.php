<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Unit;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Run other seeders first
        $this->call([
            RoleSeeder::class,
            ZoomAccountSeeder::class,
            BmnMasterSeeder::class,
        ]);

        // Create sample units
        $ipds = Unit::create([
            'name' => 'IPDS',
            'is_active' => true,
        ]);

        $sosial = Unit::create([
            'name' => 'Statistik Sosial',
            'is_active' => true,
        ]);

        $produksi = Unit::create([
            'name' => 'Statistik Produksi',
            'is_active' => true,
        ]);

        $distribusi = Unit::create([
            'name' => 'Statistik Distribusi',
            'is_active' => true,
        ]);

        $neraca = Unit::create([
            'name' => 'Neraca Wilayah dan Analisis',
            'is_active' => true,
        ]);

        // Create Super Admin
        $superAdmin = User::create([
            'unit_id' => $ipds->id,
            'name' => 'Super Administrator',
            'email' => 'admin@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567890',
            'status' => 'active',
        ]);
        $superAdmin->roles()->attach([1, 2, 3, 4, 5]); // All roles

        // Create Admin Layanan
        $adminLayanan = User::create([
            'unit_id' => $ipds->id,
            'name' => 'Admin Layanan',
            'email' => 'admin.layanan@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567891',
            'status' => 'active',
        ]);
        $adminLayanan->roles()->attach([3]); // admin_layanan

        // Create Admin Penyedia
        $adminPenyedia = User::create([
            'unit_id' => $ipds->id,
            'name' => 'Admin Penyedia',
            'email' => 'admin.penyedia@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567892',
            'status' => 'active',
        ]);
        $adminPenyedia->roles()->attach([4]); // admin_penyedia

        // Create Teknisi 1
        $teknisi1 = User::create([
            'unit_id' => $ipds->id,
            'name' => 'Ahmad Teknisi',
            'email' => 'teknisi1@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567893',
            'status' => 'active',
        ]);
        $teknisi1->roles()->attach([2]); // teknisi

        // Create Teknisi 2
        $teknisi2 = User::create([
            'unit_id' => $ipds->id,
            'name' => 'Budi Teknisi',
            'email' => 'teknisi2@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567894',
            'status' => 'active',
        ]);
        $teknisi2->roles()->attach([2]); // teknisi

        // Create Pegawai samples
        $pegawai1 = User::create([
            'unit_id' => $sosial->id,
            'name' => 'Siti Pegawai',
            'email' => 'pegawai1@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567895',
            'status' => 'active',
        ]);
        $pegawai1->roles()->attach([1]); // pegawai

        $pegawai2 = User::create([
            'unit_id' => $produksi->id,
            'name' => 'Dedi Pegawai',
            'email' => 'pegawai2@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567896',
            'status' => 'active',
        ]);
        $pegawai2->roles()->attach([1]); // pegawai

        $pegawai3 = User::create([
            'unit_id' => $distribusi->id,
            'name' => 'Eka Pegawai',
            'email' => 'pegawai3@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567897',
            'status' => 'active',
        ]);
        $pegawai3->roles()->attach([1]); // pegawai

        // Create user with multiple roles (Teknisi + Pegawai)
        $userMultiRole = User::create([
            'unit_id' => $neraca->id,
            'name' => 'Fajar Multi Role',
            'email' => 'multi@bps.go.id',
            'password' => Hash::make('password'),
            'phone' => '081234567898',
            'status' => 'active',
        ]);
        $userMultiRole->roles()->attach([1, 2]); // pegawai + teknisi

        $this->command->info('✅ Database seeding completed successfully!');
        $this->command->info('');
        $this->command->info('Default Users Created:');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('Email: admin@bps.go.id | Password: password | Role: Super Admin (All)');
        $this->command->info('Email: admin.layanan@bps.go.id | Password: password | Role: Admin Layanan');
        $this->command->info('Email: admin.penyedia@bps.go.id | Password: password | Role: Admin Penyedia');
        $this->command->info('Email: teknisi1@bps.go.id | Password: password | Role: Teknisi');
        $this->command->info('Email: teknisi2@bps.go.id | Password: password | Role: Teknisi');
        $this->command->info('Email: pegawai1@bps.go.id | Password: password | Role: Pegawai');
        $this->command->info('Email: pegawai2@bps.go.id | Password: password | Role: Pegawai');
        $this->command->info('Email: pegawai3@bps.go.id | Password: password | Role: Pegawai');
        $this->command->info('Email: multi@bps.go.id | Password: password | Role: Pegawai + Teknisi');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }
}
