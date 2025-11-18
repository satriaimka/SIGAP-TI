<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApproveZoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'zoom_account_id' => 'required|exists:zoom_accounts,id',
            'meeting_link' => 'required|url',
            'passcode' => 'required|string|max:50',
        ];
    }
}
