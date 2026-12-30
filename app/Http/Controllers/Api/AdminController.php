<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    private function expectedPasscode(): string
    {
        return (string) env('ADMIN_PASSCODE', 'aurelia2026');
    }

    private function expectedToken(): string
    {
        return hash_hmac('sha256', 'aurelia-admin', $this->expectedPasscode() . '|' . config('app.key'));
    }

    private function authorizeAdmin(Request $request): ?JsonResponse
    {
        $token = $request->header('X-Admin-Token', '');
        if (!hash_equals($this->expectedToken(), (string) $token)) {
            return response()->json(['message' => 'Unauthorized admin session.'], 401);
        }
        return null;
    }

    private function storeUploadedImage($file): string
    {
        $dir = public_path('uploads/properties');
        File::ensureDirectoryExists($dir);

        $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
        $name = 'prop-' . Str::random(10) . '-' . time() . '.' . $ext;
        $file->move($dir, $name);

        return '/uploads/properties/' . $name;
    }

    private function storeUploadedVideo($file): string
    {
        $dir = public_path('uploads/videos');
        File::ensureDirectoryExists($dir);

        $ext = strtolower($file->getClientOriginalExtension() ?: 'mp4');
        $name = 'tour-' . Str::random(10) . '-' . time() . '.' . $ext;
        $file->move($dir, $name);

        return '/uploads/videos/' . $name;
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'passcode' => ['required', 'string'],
        ]);

        if (!hash_equals($this->expectedPasscode(), trim($data['passcode']))) {
            return response()->json(['message' => 'Incorrect admin passcode.'], 422);
        }

        return response()->json([
            'token' => $this->expectedToken(),
            'message' => 'Signed in to Admin Panel.',
        ]);
    }

    public function storeProject(Request $request): JsonResponse
    {
        if ($unauth = $this->authorizeAdmin($request)) {
            return $unauth;
        }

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
            'description' => ['required', 'string', 'max:3000'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
            'featured' => ['nullable'],
            'deal_status' => ['nullable', 'string', 'max:40'],
            'video_url' => ['nullable', 'string', 'max:500'],
            'video_file' => ['nullable', 'file', 'mimes:mp4,webm,mov,m4v', 'max:30720'],
            'image' => ['nullable', 'string', 'max:255'],
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'gallery_files' => ['nullable', 'array', 'max:8'],
            'gallery_files.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'existing_gallery' => ['nullable', 'array'],
            'existing_gallery.*' => ['string', 'max:255'],
        ]);

        $mainImage = $data['image'] ?? '/images/garden-villa.png';
        if ($request->hasFile('image_file')) {
            $mainImage = $this->storeUploadedImage($request->file('image_file'));
        }

        $gallery = array_values(array_filter($data['existing_gallery'] ?? []));
        if ($request->hasFile('gallery_files')) {
            foreach ($request->file('gallery_files') as $file) {
                $gallery[] = $this->storeUploadedImage($file);
            }
        }
        if (!in_array($mainImage, $gallery, true)) {
            array_unshift($gallery, $mainImage);
        }

        $videoUrl = $data['video_url'] ?? null;
        if ($request->hasFile('video_file')) {
            $videoUrl = $this->storeUploadedVideo($request->file('video_file'));
        }

        $nextNumber = (Project::max('id') ?? 0) + 101;

        $project = Project::create([
            'listing_code' => 'AE-' . $nextNumber,
            'title' => $data['title'],
            'locality' => $data['locality'],
            'location' => $data['location'],
            'type' => $data['type'],
            'status' => $data['status'],
            'facing' => $data['facing'] ?: 'East',
            'approval' => $data['approval'] ?: 'Clear Title',
            'price' => $data['price'],
            'price_lakhs' => $data['price_lakhs'] ?? null,
            'beds' => $data['beds'] ?? 0,
            'baths' => $data['baths'] ?? 0,
            'area' => $data['area'],
            'description' => $data['description'],
            'contact_phone' => $data['contact_phone'] ?: '+91 90000 00000',
            'featured' => filter_var($request->input('featured', false), FILTER_VALIDATE_BOOLEAN),
            'deal_status' => $data['deal_status'] ?: 'Available',
            'posted_by' => 'Trusted Broker',
            'image' => $mainImage,
            'gallery' => array_values(array_unique($gallery)),
            'video_url' => $videoUrl,
        ]);

        return response()->json($project, 201);
    }

    public function updateProject(Request $request, Project $project): JsonResponse
    {
        if ($unauth = $this->authorizeAdmin($request)) {
            return $unauth;
        }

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
            'description' => ['required', 'string', 'max:3000'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
            'featured' => ['nullable'],
            'deal_status' => ['nullable', 'string', 'max:40'],
            'video_url' => ['nullable', 'string', 'max:500'],
            'video_file' => ['nullable', 'file', 'mimes:mp4,webm,mov,m4v', 'max:30720'],
            'image' => ['nullable', 'string', 'max:255'],
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'gallery_files' => ['nullable', 'array', 'max:8'],
            'gallery_files.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'existing_gallery' => ['nullable', 'array'],
            'existing_gallery.*' => ['string', 'max:255'],
        ]);

        $mainImage = $data['image'] ?? $project->image;
        if ($request->hasFile('image_file')) {
            $mainImage = $this->storeUploadedImage($request->file('image_file'));
        }

        $gallery = array_values(array_filter($data['existing_gallery'] ?? ($project->gallery ?? [])));
        if ($request->hasFile('gallery_files')) {
            foreach ($request->file('gallery_files') as $file) {
                $gallery[] = $this->storeUploadedImage($file);
            }
        }
        if (!in_array($mainImage, $gallery, true)) {
            array_unshift($gallery, $mainImage);
        }

        $videoUrl = $data['video_url'] ?? null;
        if ($request->hasFile('video_file')) {
            $videoUrl = $this->storeUploadedVideo($request->file('video_file'));
        }

        $project->update([
            'title' => $data['title'],
            'locality' => $data['locality'],
            'location' => $data['location'],
            'type' => $data['type'],
            'status' => $data['status'],
            'facing' => $data['facing'] ?: 'East',
            'approval' => $data['approval'] ?: 'Clear Title',
            'price' => $data['price'],
            'price_lakhs' => $data['price_lakhs'] ?? null,
            'beds' => $data['beds'] ?? 0,
            'baths' => $data['baths'] ?? 0,
            'area' => $data['area'],
            'description' => $data['description'],
            'contact_phone' => $data['contact_phone'] ?: '+91 90000 00000',
            'featured' => filter_var($request->input('featured', false), FILTER_VALIDATE_BOOLEAN),
            'deal_status' => $data['deal_status'] ?: ($project->deal_status ?: 'Available'),
            'image' => $mainImage,
            'gallery' => array_values(array_unique($gallery)),
            'video_url' => $videoUrl,
        ]);

        return response()->json($project);
    }

    public function destroyProject(Request $request, Project $project): JsonResponse
    {
        if ($unauth = $this->authorizeAdmin($request)) {
            return $unauth;
        }

        $project->delete();
        return response()->json(['message' => 'Listing deleted.']);
    }

    public function enquiries(Request $request): JsonResponse
    {
        if ($unauth = $this->authorizeAdmin($request)) {
            return $unauth;
        }

        return response()->json(Enquiry::orderByDesc('id')->get());
    }

    public function destroyEnquiry(Request $request, Enquiry $enquiry): JsonResponse
    {
        if ($unauth = $this->authorizeAdmin($request)) {
            return $unauth;
        }

        $enquiry->delete();
        return response()->json(['message' => 'Enquiry removed.']);
    }
}
