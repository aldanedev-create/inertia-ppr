<?php

namespace App\Ppr;

use Illuminate\Http\Request;
use Inertia\Ssr\HttpGateway;
use Inertia\Ssr\Response as SsrResponse;

class PprGateway extends HttpGateway
{
    public function dispatch(array $page, ?Request $request = null): ?SsrResponse
    {
        $key = $this->cacheKey($page);
        $cached = $this->readCache($key);

        if ($cached !== null) {
            $this->log([
                'event' => 'HIT',
                'key' => $key,
                'component' => $page['component'] ?? null,
                'url' => $page['url'] ?? null,
            ]);
            return $this->compose($cached, $page);
        }

        $this->log([
            'event' => 'MISS',
            'key' => $key,
            'component' => $page['component'] ?? null,
            'url' => $page['url'] ?? null,
        ]);

        $response = parent::dispatch($page, $request);

        if ($response === null) {
            $this->log(['event' => 'MISS_SSR_NULL', 'key' => $key]);
            return null;
        }

        $shell = $this->extractShell($response);

        if ($shell === null) {
            $this->log(['event' => 'MISS_UNEXTRACTABLE', 'key' => $key]);
            return $response;
        }

        $this->writeCache($key, $shell);
        $this->log(['event' => 'MISS_STORED', 'key' => $key]);

        return $response;
    }

    private function cacheKey(array $page): string
    {
        $component = $page['component'] ?? '';
        $version = $page['version'] ?? '';
        return 'ppr_' . md5($component . '|' . $version);
    }

    private function extractShell(SsrResponse $response): ?array
    {
        $body = $response->body ?? '';
        $marker = '<div data-server-rendered="true" id="app">';
        $pos = strpos($body, $marker);

        if ($pos === false) {
            return null;
        }

        return [
            'head' => $response->head ?? '',
            'markup' => substr($body, $pos),
        ];
    }

    private function compose(array $shell, array $page): SsrResponse
    {
        $scriptTag = '<script data-page="app" type="application/json">'
            . json_encode($page)
            . '</script>';
        $body = $scriptTag . $shell['markup'];
        return new SsrResponse($shell['head'], $body);
    }

    private function cacheDir(): string
    {
        $dir = storage_path('ppr-shell-cache');
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }
        return $dir;
    }

    private function readCache(string $key): ?array
    {
        $file = $this->cacheDir() . '/' . $key . '.json';
        if (!is_file($file)) {
            return null;
        }
        $data = json_decode((string) file_get_contents($file), true);
        if (!is_array($data) || !isset($data['head']) || !isset($data['markup'])) {
            return null;
        }
        return $data;
    }

    private function writeCache(string $key, array $shell): void
    {
        file_put_contents(
            $this->cacheDir() . '/' . $key . '.json',
            json_encode($shell)
        );
    }

    private function log(array $data): void
    {
        file_put_contents(
            storage_path('logs/ppr-cache.log'),
            json_encode($data) . "\n",
            FILE_APPEND
        );
    }
}