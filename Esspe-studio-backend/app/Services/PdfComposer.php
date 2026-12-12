<?php

namespace App\Services;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Mpdf\HTMLParserMode;
use Mpdf\Mpdf;
use Mpdf\Output\Destination;

class PdfComposer
{
    public function __construct(private ImageToPdf $imageToPdf)
    {
    }

    /**
     * @param array{first:array,rest:array}|null $margins  millimetres
     */
    public function render(string $html, ?string $templatePath = null, ?string $templateExt = null, ?array $margins = null): string
    {
        $margins = $margins ?? config('quotation.default_margins');
        $first = $margins['first'];
        $rest = $margins['rest'];

        $tmp = storage_path('app/tmp/mpdf');
        File::ensureDirectoryExists($tmp);

        $generatedTemplate = null;

        try {
            // Image templates are wrapped into a one-page PDF so they behave like PDF templates
            if ($templatePath && $templateExt !== 'pdf') {
                $generatedTemplate = storage_path('app/tmp/tpl_'.Str::random(16).'.pdf');
                $this->imageToPdf->convert($templatePath, $generatedTemplate);
                $templatePath = $generatedTemplate;
            }

            $mpdf = new Mpdf([
                'mode'              => 'utf-8',
                'format'            => 'A4',
                'orientation'       => 'P',
                'margin_left'       => $rest['left'],
                'margin_right'      => $rest['right'],
                'margin_top'        => $rest['top'],
                'margin_bottom'     => $rest['bottom'],
                'margin_header'     => 0,
                'margin_footer'     => 0,
                'default_font'      => config('quotation.font'),
                'default_font_size' => config('quotation.font_size_pt'),
                'tempDir'           => $tmp,
                'autoScriptToLang'  => true,
                'autoLangToFont'    => true,
            ]);

            $mpdf->SetTitle('Quotation');
            $mpdf->SetCreator('Quotation Studio');

            if ($templatePath) {
                // true = the last template page repeats for all remaining pages
                $mpdf->SetDocTemplate($templatePath, true);
            }

            $mpdf->WriteHTML($this->pageCss($first, $rest), HTMLParserMode::HEADER_CSS);
            $mpdf->WriteHTML(
                (string) file_get_contents(resource_path('pdf/quotation.css')),
                HTMLParserMode::HEADER_CSS
            );
            $mpdf->WriteHTML($html, HTMLParserMode::HTML_BODY);

            return $mpdf->Output('', Destination::STRING_RETURN);
        } finally {
            if ($generatedTemplate && is_file($generatedTemplate)) {
                @unlink($generatedTemplate);
            }
        }
    }

    private function pageCss(array $first, array $rest): string
    {
        return sprintf(
            '@page { margin-top:%smm; margin-right:%smm; margin-bottom:%smm; margin-left:%smm; }
             @page :first { margin-top:%smm; margin-right:%smm; margin-bottom:%smm; margin-left:%smm; }',
            $rest['top'], $rest['right'], $rest['bottom'], $rest['left'],
            $first['top'], $first['right'], $first['bottom'], $first['left'],
        );
    }
}