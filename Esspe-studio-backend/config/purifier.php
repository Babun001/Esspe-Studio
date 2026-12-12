<?php

return [
    'encoding'         => 'UTF-8',
    'finalize'         => true,
    'ignoreNonStrings' => false,
    'cachePath'        => storage_path('app/purifier'),
    'cacheFileMode'    => 0755,
    'settings'         => [
        'default' => [
            'HTML.Doctype'             => 'HTML 4.01 Transitional',
            'HTML.Allowed'             => 'p[style],br,strong,b,em,i,u,s,sub,sup,'
                . 'h1[style],h2[style],h3[style],h4[style],'
                . 'ul,ol,li,blockquote,hr,div[style],span[style],'
                . 'table[style],colgroup,col[style|span],thead,tbody,tfoot,tr[style],'
                . 'th[style|colspan|rowspan],td[style|colspan|rowspan]',
            'CSS.AllowedProperties'    => 'text-align,font-weight,font-style,text-decoration,'
                . 'width,color,background-color,vertical-align',
            'AutoFormat.AutoParagraph' => false,
            'AutoFormat.RemoveEmpty'   => false,
            'Attr.EnableID'            => false,
        ],
    ],
];