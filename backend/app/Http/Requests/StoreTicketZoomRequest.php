<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketZoomRequest extends FormRequest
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
            'start_at' => 'required|date|after:now',
            'end_at' => 'required|date|after:start_at',
            'cohost_name' => 'nullable|string|max:150',
            'breakout_rooms' => 'nullable|integer|min:0|max:50',
            'participants_est' => 'nullable|integer|min:1',
            'supporting_file' => 'nullable|file|max:10240|mimes:jpg,jpeg,png,pdf,doc,docx',
        ];
    }
}
