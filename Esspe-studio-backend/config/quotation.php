<?php

return [
    // Default safe content area in millimetres (A4: 210 x 297)
    'default_margins' => [
        'first' => ['top' => 55, 'right' => 18, 'bottom' => 30, 'left' => 18],
        'rest'  => ['top' => 40, 'right' => 18, 'bottom' => 30, 'left' => 18],
    ],

    'font' => env('QUOTATION_FONT', 'dejavusans'),
    'font_size_pt' => 10.5,
];