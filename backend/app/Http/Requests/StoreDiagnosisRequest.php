<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDiagnosisRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'inspection_note' => 'required|string',
            'root_cause' => 'required|string',
            'final_problem_type' => ['required', Rule::in(['hardware', 'software', 'lainnya'])],
            'can_repair_directly' => 'required|boolean',
            'repair_action' => 'required_if:can_repair_directly,true|nullable|string',
            'repair_result' => [
                'required_if:can_repair_directly,true',
                'nullable',
                Rule::in(['berhasil', 'masih_bermasalah', 'tidak_diperbaiki'])
            ],
            'next_action' => ['required', Rule::in(['none', 'sparepart', 'vendor', 'license'])],
            'next_action_note' => 'nullable|string',
            'repairable' => 'required|boolean',
            'unrepairable_reason' => 'required_if:repairable,false|nullable|string',
            
            // Untuk sparepart jika next_action = sparepart
            'spareparts' => 'required_if:next_action,sparepart|array',
            'spareparts.*.name' => 'required|string|max:150',
            'spareparts.*.quantity' => 'required|integer|min:1',
            'spareparts.*.unit' => ['required', Rule::in(['unit', 'paket', 'lisensi'])],
            'spareparts.*.remarks' => 'nullable|string',
            
            // Untuk vendor
            'vendor_name' => 'required_if:next_action,vendor|nullable|string|max:150',
            
            // Untuk lisensi
            'licenses' => 'required_if:next_action,license|array',
            'licenses.*.name' => 'required|string|max:150',
            'licenses.*.quantity' => 'required|integer|min:1',
        ];
    }
}
