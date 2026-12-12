<?php

namespace App\Services\Parsers;

use Smalot\PdfParser\Parser;

class PdfTextParser
{
    public function toHtml(string $path): string
    {
        $text = (new Parser())->parseFile($path)->getText();

        return (new TextParser())->toHtml($text);
    }
}