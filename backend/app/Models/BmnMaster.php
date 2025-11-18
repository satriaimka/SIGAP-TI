<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class BmnMaster extends Model
{
    public $timestamps = false;

    protected $table = 'bmn_master';

    protected $fillable = [
        'kode_barang',
        'nup',
        'nama_barang',
        'merk',
        'tipe_barang',
        'ruangan',
        'kondisi',
        'status_operasional',
        'sisa_umur_semester',
    ];

    protected $casts = [
        'sisa_umur_semester' => 'integer',
    ];

    public function assets(): HasMany
    {
        return $this->hasMany(AssetBmn::class, 'bmn_master_id');
    }
}
