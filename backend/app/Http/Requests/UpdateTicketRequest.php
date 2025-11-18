<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'description' => 'sometimes|string',
            'attachments' => 'sometimes|array',
            'attachments.*' => 'file|mimes:jpg,jpeg,png,pdf,doc,docx|max:5120',
        ];
    }

    public function messages(): array
    {
        return [
            'attachments.*.mimes' => 'File harus berformat: jpg, jpeg, png, pdf, doc, docx',
            'attachments.*.max' => 'Ukuran file maksimal 5MB',
        ];
    }
}
