<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAttachmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'attachments' => 'required|array',
            'attachments.*' => 'file|mimes:jpg,jpeg,png,pdf,doc,docx,xlsx,zip|max:10240',
        ];
    }

    public function messages(): array
    {
        return [
            'attachments.required' => 'File lampiran harus diisi',
            'attachments.*.mimes' => 'File harus berformat: jpg, jpeg, png, pdf, doc, docx, xlsx, zip',
            'attachments.*.max' => 'Ukuran file maksimal 10MB',
        ];
    }
}
