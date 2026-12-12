<?php

namespace App\Services\Parsers;

use PhpOffice\PhpWord\IOFactory;

class DocxParser
{
    public function toHtml(string $path): string
    {
        $phpWord = IOFactory::load($path, 'Word2007');
        $writer = IOFactory::createWriter($phpWord, 'HTML');
        $full = $writer->getContent();

        if (preg_match('/<body[^>]*>(.*)<\/body>/is', $full, $m)) {
            return $m[1];
        }

        return $full;
    }
}