<?php

namespace App\Services;

use RuntimeException;

/**
 * Wraps a JPG/PNG into a one-page A4 PDF (PDF 1.4, plain xref table) so it can be
 * imported as a template exactly like an uploaded PDF letterhead.
 */
class ImageToPdf
{
    private const PAGE_W = 595.28; // A4 in points
    private const PAGE_H = 841.89;
    private const MAX_PX = 2480;   // A4 width at 300 dpi

    public function convert(string $imagePath, string $outPath): void
    {
        $info = @getimagesize($imagePath);
        if ($info === false) {
            throw new RuntimeException('Unreadable image.');
        }

        $src = match ($info[2]) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($imagePath),
            IMAGETYPE_PNG  => @imagecreatefrompng($imagePath),
            default        => throw new RuntimeException('Only JPG and PNG images are supported.'),
        };
        if (! $src) {
            throw new RuntimeException('Could not decode image.');
        }

        $w = imagesx($src);
        $h = imagesy($src);

        // Flatten onto white: removes transparency, normalises colour mode
        $canvas = imagecreatetruecolor($w, $h);
        imagefill($canvas, 0, 0, imagecolorallocate($canvas, 255, 255, 255));
        imagecopy($canvas, $src, 0, 0, 0, 0, $w, $h);
        imagedestroy($src);

        if ($w > self::MAX_PX) {
            $scaled = imagescale($canvas, self::MAX_PX, -1, IMG_BICUBIC);
            if ($scaled) {
                imagedestroy($canvas);
                $canvas = $scaled;
                $w = imagesx($canvas);
                $h = imagesy($canvas);
            }
        }

        ob_start();
        imagejpeg($canvas, null, 92);
        $jpeg = (string) ob_get_clean();
        imagedestroy($canvas);

        file_put_contents($outPath, $this->buildPdf($jpeg, $w, $h));
    }

    private function buildPdf(string $jpeg, int $w, int $h): string
    {
        $pw = self::PAGE_W;
        $ph = self::PAGE_H;
        $content = sprintf('q %.2F 0 0 %.2F 0 0 cm /Im0 Do Q', $pw, $ph);

        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => sprintf(
                '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 %.2F %.2F] '
                .'/Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /Contents 5 0 R >>',
                $pw,
                $ph
            ),
            4 => sprintf(
                "<< /Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace /DeviceRGB "
                ."/BitsPerComponent 8 /Filter /DCTDecode /Length %d >>\nstream\n%s\nendstream",
                $w,
                $h,
                strlen($jpeg),
                $jpeg
            ),
            5 => sprintf("<< /Length %d >>\nstream\n%s\nendstream", strlen($content), $content),
        ];

        $pdf = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
        $offsets = [];
        foreach ($objects as $num => $body) {
            $offsets[$num] = strlen($pdf);
            $pdf .= "{$num} 0 obj\n{$body}\nendobj\n";
        }

        $xref = strlen($pdf);
        $count = count($objects) + 1;
        $pdf .= "xref\n0 {$count}\n0000000000 65535 f \n";
        foreach ($offsets as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }
        $pdf .= "trailer\n<< /Size {$count} /Root 1 0 R >>\nstartxref\n{$xref}\n%%EOF\n";

        return $pdf;
    }
}