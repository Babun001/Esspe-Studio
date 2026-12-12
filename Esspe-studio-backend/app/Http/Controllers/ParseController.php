<?php

namespace App\Http\Controllers;

use App\Services\HtmlSanitizer;
use App\Services\Parsers\DocxParser;
use App\Services\Parsers\PdfTextParser;
use App\Services\Parsers\TextParser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class ParseController extends Controller
{
    public function store(
        Request $request,
        DocxParser $docx,
        PdfTextParser $pdf,
        TextParser $text,
        HtmlSanitizer $sanitizer,
    ): JsonResponse {
        $request->validate([
            'file' => ['nullable', 'file', 'max:10240', 'extensions:pdf,docx,txt'],
            'text' => ['nullable', 'string', 'max:200000'],
        ]);

        if (! $request->hasFile('file') && ! filled($request->input('text'))) {
            return response()->json(['message' => 'Upload a file or paste some text.'], 422);
        }

        $warnings = [];

        try {
            if ($request->hasFile('file')) {
                $file = $request->file('file');
                $ext = strtolower($file->getClientOriginalExtension());

                $html = match ($ext) {
                    'docx' => $docx->toHtml($file->getRealPath()),
                    'pdf'  => $pdf->toHtml($file->getRealPath()),
                    default => $text->toHtml((string) file_get_contents($file->getRealPath())),
                };

                if ($ext === 'pdf') {
                    $warnings[] = 'PDF text was extracted without its layout. Please check tables and line breaks in the editor.';
                }
            } else {
                $ext = 'text';
                $html = $text->toHtml($request->string('text')->toString());
            }
        } catch (Throwable $e) {
            report($e);

            return response()->json(['message' => 'This file could not be read. Try a .docx, a text-based PDF, or paste the text.'], 422);
        }

        $html = $sanitizer->clean($html);

        if ($html === '') {
            return response()->json(['message' => 'No readable text was found.'], 422);
        }

        return response()->json([
            'html'     => $html,
            'source'   => $ext,
            'warnings' => $warnings,
        ]);
    }
}