<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\BmnMaster;
use App\Models\AssetBmn;

class StoreTicketRepairRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'kode_barang' => 'required|string|max:20',
            'nup' => 'required|string|max:20',
            'location' => 'required|string|max:150',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|max:10240|mimes:jpg,jpeg,png,pdf,doc,docx',
        ];
    }

    public function withValidator($validator)
    {
        $validator->after(function ($validator) {
            $kodeBarang = $this->input('kode_barang');
            $nup = $this->input('nup');

            // Validasi KB + NUP harus ada di bmn_master ATAU assets_bmn
            $existsInAssets = AssetBmn::where('kode_barang', $kodeBarang)
                ->where('nup', $nup)
                ->exists();

            $existsInMaster = BmnMaster::where('kode_barang', $kodeBarang)
                ->where('nup', $nup)
                ->exists();

            if (!$existsInAssets && !$existsInMaster) {
                $validator->errors()->add('kode_barang', 
                    'Kombinasi Kode Barang dan NUP tidak ditemukan di database BMN.');
            }
        });
    }
}
