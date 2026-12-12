<?php

namespace App\Http\Controllers;

use App\Http\Requests\RenderPdfRequest;
use App\Services\HtmlSanitizer;
use App\Services\PdfComposer;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Mpdf\MpdfException;
use setasign\Fpdi\PdfParser\PdfParserException;
use Throwable;

class PdfController extends Controller
{
    public function preview(RenderPdfRequest $request, PdfComposer $composer, HtmlSanitizer $sanitizer): Response
    {
        return $this->build($request, $composer, $sanitizer, 'inline', 'preview.pdf');
    }

    public function generate(RenderPdfRequest $request, PdfComposer $composer, HtmlSanitizer $sanitizer): Response
    {
        $name = Str::slug($request->input('filename') ?: 'quotation') ?: 'quotation';

        return $this->build($request, $composer, $sanitizer, 'attachment', $name.'.pdf');
    }

    private function build(RenderPdfRequest $request, PdfComposer $composer, HtmlSanitizer $sanitizer, string $disposition, string $filename): Response
    {
        $html = $sanitizer->clean($request->input('html'));

        $templatePath = null;
        $templateExt = null;

        if ($request->hasFile('template')) {
            $file = $request->file('template');
            $templatePath = $file->getRealPath();
            $templateExt = strtolower($file->getClientOriginalExtension());
            $templateExt = $templateExt === 'jpeg' ? 'jpg' : $templateExt;
        }

        try {
            $pdf = $composer->render($html, $templatePath, $templateExt, $request->input('margins'));
        } catch (PdfParserException $e) {
            return response()->json([
                'message' => 'This PDF template uses a compression format that cannot be imported. '
                    .'Re-save it as PDF 1.4 ("Save as" or "Print to PDF"), or upload it as a PNG/JPG instead.',
            ], 422);
        } catch (MpdfException|Throwable $e) {
            report($e);

            return response()->json(['message' => 'The PDF could not be generated.'], 500);
        }

        return response($pdf, 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => $disposition.'; filename="'.$filename.'"',
            'Cache-Control'       => 'no-store',
        ]);
    }
}