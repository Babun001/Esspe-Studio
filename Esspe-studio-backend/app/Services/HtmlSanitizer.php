<?php

namespace App\Services;

use Mews\Purifier\Facades\Purifier;

class HtmlSanitizer
{
    public function clean(string $html): string
    {
        return trim((string) Purifier::clean($html));
    }
}