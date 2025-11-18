<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'unit_id' => 'nullable|exists:units,id',
            'unit' => 'nullable|string|max:150', // Support both unit_id and unit name
            'name' => 'required|string|max:150',
            'email' => 'required|email|max:150|unique:users,email',
            'password' => 'required|string|min:8',
            'password_confirmation' => 'required|same:password',
            'phone' => 'nullable|string|max:50',
            'status' => ['nullable', Rule::in(['active', 'suspended'])],
            'role_ids' => 'required_without:roles|array|min:1',
            'role_ids.*' => 'exists:roles,id',
            'roles' => 'required_without:role_ids|array|min:1',
            'roles.*' => 'string|exists:roles,name',
        ];
    }
}
