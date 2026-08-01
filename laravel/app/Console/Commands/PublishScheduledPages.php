<?php

namespace App\Console\Commands;

use App\Models\Page;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class PublishScheduledPages extends Command
{
    protected $signature = 'pages:publish-scheduled';

    protected $description = 'Marks scheduled pages as live once their publish date has passed, and reverts pages whose schedule was pushed back into the future.';

    public function handle(): int
    {
        $newlyLive = Page::query()
            ->where('status', Page::STATUS_PUBLISHED)
            ->where('is_live', false)
            ->where(function ($q) {
                $q->whereNull('publish_date')->orWhere('publish_date', '<=', now());
            })
            ->get();

        foreach ($newlyLive as $page) {
            $page->update(['is_live' => true]);
            Log::info("Page #{$page->id} \"{$page->title}\" is now live.");
            $this->line("Live: [{$page->id}] {$page->title}");
        }

        // Handles the edge case where an admin edits a live page's publish_date
        // back into the future, or unpublishes it - keeps is_live in sync.
        $shouldNotBeLive = Page::query()
            ->where('is_live', true)
            ->where(function ($q) {
                $q->where('status', '!=', Page::STATUS_PUBLISHED)
                    ->orWhere('publish_date', '>', now());
            })
            ->get();

        foreach ($shouldNotBeLive as $page) {
            $page->update(['is_live' => false]);
            Log::info("Page #{$page->id} \"{$page->title}\" taken down (no longer due/published).");
            $this->line("Taken down: [{$page->id}] {$page->title}");
        }

        $total = $newlyLive->count() + $shouldNotBeLive->count();

        if ($total === 0) {
            $this->info('No changes - all pages already in sync.');
        } else {
            $this->info("{$total} page(s) updated.");
        }

        return self::SUCCESS;
    }
}
