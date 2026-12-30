<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    private const TYPE_IMAGES = [
        'Villa' => '/images/cliff-villa.png',
        'Independent House' => '/images/garden-villa.png',
        'Apartment' => '/images/apartment.png',
        'Penthouse' => '/images/penthouse.png',
        'DTCP Plot' => '/images/beach-villa.png',
        'Farmland' => '/images/garden-villa.png',
        'Commercial' => '/images/apartment.png',
    ];

    public function index(Request $request): JsonResponse
    {
        $query = Project::query();

        if ($request->boolean('featured')) {
            $query->where('featured', true);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        if ($request->filled('locality')) {
            $query->where('locality', $request->string('locality'));
        }

        if ($request->filled('facing')) {
            $query->where('facing', $request->string('facing'));
        }

        if ($request->filled('q')) {
            $q = '%' . trim($request->string('q')->toString()) . '%';
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', $q)
                    ->orWhere('location', 'like', $q)
                    ->orWhere('locality', 'like', $q)
                    ->orWhere('listing_code', 'like', $q)
                    ->orWhere('type', 'like', $q);
            });
        }

        return response()->json($query->orderByDesc('featured')->orderByDesc('id')->get());
    }

    public function show(Project $project): JsonResponse
    {
        return response()->json($project);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'locality' => ['required', 'string', 'max:80'],
            'location' => ['required', 'string', 'max:160'],
            'type' => ['required', 'string', 'max:60'],
            'status' => ['required', 'string', 'max:40'],
            'facing' => ['nullable', 'string', 'max:30'],
            'approval' => ['nullable', 'string', 'max:60'],
            'price' => ['required', 'string', 'max:60'],
            'price_lakhs' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'beds' => ['nullable', 'integer', 'min:0', 'max:30'],
            'baths' => ['nullable', 'integer', 'min:0', 'max:30'],
            'area' => ['required', 'integer', 'min:100', 'max:1000000'],
            'description' => ['required', 'string', 'max:2000'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
        ]);

        $nextNumber = (Project::max('id') ?? 0) + 101;
        $data['listing_code'] = 'AE-' . $nextNumber;
        $data['beds'] = $data['beds'] ?? 0;
        $data['baths'] = $data['baths'] ?? 0;
        $data['facing'] = $data['facing'] ?: 'East';
        $data['approval'] = $data['approval'] ?: 'Clear Title';
        $data['posted_by'] = 'Owner';
        $data['featured'] = false;
        $data['image'] = self::TYPE_IMAGES[$data['type']] ?? '/images/garden-villa.png';

        $project = Project::create($data);

        return response()->json($project, 201);
    }
}
