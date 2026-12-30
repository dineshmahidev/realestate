<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'listing_code',
        'title',
        'location',
        'locality',
        'type',
        'facing',
        'approval',
        'status',
        'price',
        'price_lakhs',
        'beds',
        'baths',
        'area',
        'image',
        'gallery',
        'video_url',
        'description',
        'featured',
        'deal_status',
        'posted_by',
        'contact_phone',
    ];

    protected function casts(): array
    {
        return [
            'featured' => 'boolean',
            'beds' => 'integer',
            'baths' => 'integer',
            'area' => 'integer',
            'price_lakhs' => 'integer',
            'gallery' => 'array',
        ];
    }
}
