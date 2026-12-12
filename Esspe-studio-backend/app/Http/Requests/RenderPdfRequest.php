<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RenderPdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // margins arrive as a JSON string because the request is multipart
        if (is_string($this->margins)) {
            $this->merge(['margins' => json_decode($this->margins, true)]);
        }
    }

    public function rules(): array
    {
        $mm = ['required', 'numeric', 'min:0', 'max:120'];

        return [
            'html'                  => ['required', 'string', 'max:500000'],
            'template'              => ['nullable', 'file', 'max:15360', 'mimes:pdf,png,jpg,jpeg'],
            'margins'               => ['nullable', 'array'],
            'margins.first.top'     => $mm,
            'margins.first.right'   => $mm,
            'margins.first.bottom'  => $mm,
            'margins.first.left'    => $mm,
            'margins.rest.top'      => $mm,
            'margins.rest.right'    => $mm,
            'margins.rest.bottom'   => $mm,
            'margins.rest.left'     => $mm,
            'filename'              => ['nullable', 'string', 'max:80'],
        ];
    }
}