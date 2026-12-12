<?php

namespace App\Services\Parsers;

class TextParser
{
    public function toHtml(string $text): string
    {
        $text = trim(str_replace("\r", '', $text));
        $paragraphs = preg_split("/\n{2,}/", $text) ?: [];

        return collect($paragraphs)
            ->map(fn (string $p) => '<p>'.nl2br(e(trim($p))).'</p>')
            ->implode("\n");
    }
}