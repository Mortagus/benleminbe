<?php

namespace App\Public\Service;

use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * Knows the cv/ directory: RenderCV sources (cv.<locale>.yaml and the theme
 * folders next to them) and the committed PDFs in cv/build/.
 *
 * A PDF is up to date when the fingerprint stored next to it matches the
 * fingerprint of its current sources.
 */
final readonly class CvProvider
{
    public const string FALLBACK_LOCALE = 'en';

    private const string BUILD_DIRECTORY = 'build';

    private string $cvDirectory;

    public function __construct(
        #[Autowire('%kernel.project_dir%/cv')]
        string $cvDirectory,
    ) {
        $this->cvDirectory = rtrim($cvDirectory, '/');
    }

    /**
     * Returns the PDF to serve for a locale, falling back to English while
     * the requested locale has no generated PDF.
     *
     * @return array{path: string, locale: string, version: string}|null
     */
    public function getCv(string $locale): ?array
    {
        foreach (array_unique([$locale, self::FALLBACK_LOCALE]) as $candidateLocale) {
            $pdfPath = $this->getPdfPath($candidateLocale);

            if (is_file($pdfPath)) {
                return [
                    'path' => $pdfPath,
                    'locale' => $candidateLocale,
                    'version' => substr($this->getStoredFingerprint($candidateLocale) ?? hash_file('sha256', $pdfPath), 0, 12),
                ];
            }
        }

        return null;
    }

    /**
     * @return list<string> locales that have a cv.<locale>.yaml source
     */
    public function getSourceLocales(): array
    {
        $locales = [];

        foreach (glob($this->cvDirectory . '/cv.*.yaml') ?: [] as $sourcePath) {
            if (preg_match('/^cv\.([a-z]{2})\.yaml$/', basename($sourcePath), $matches) === 1) {
                $locales[] = $matches[1];
            }
        }

        sort($locales);

        return $locales;
    }

    public function getCvDirectory(): string
    {
        return $this->cvDirectory;
    }

    public function getSourcePath(string $locale): string
    {
        return $this->cvDirectory . '/cv.' . $locale . '.yaml';
    }

    public function getPdfPath(string $locale): string
    {
        return $this->cvDirectory . '/' . self::BUILD_DIRECTORY . '/cv.' . $locale . '.pdf';
    }

    public function getFingerprintPath(string $locale): string
    {
        return $this->cvDirectory . '/' . self::BUILD_DIRECTORY . '/cv.' . $locale . '.fingerprint';
    }

    /**
     * Hashes the locale YAML and every file of the theme folders (any
     * subdirectory of cv/ except build/), so a change in the content or in
     * the visual theme changes the fingerprint.
     */
    public function computeFingerprint(string $locale): string
    {
        $context = hash_init('sha256');

        foreach ($this->listSourceFiles($locale) as $relativePath) {
            hash_update($context, $relativePath . "\0");
            hash_update_file($context, $this->cvDirectory . '/' . $relativePath);
            hash_update($context, "\0");
        }

        return hash_final($context);
    }

    public function getStoredFingerprint(string $locale): ?string
    {
        $fingerprintPath = $this->getFingerprintPath($locale);

        if (!is_file($fingerprintPath)) {
            return null;
        }

        return trim((string) file_get_contents($fingerprintPath));
    }

    public function isUpToDate(string $locale): bool
    {
        return is_file($this->getPdfPath($locale))
            && $this->getStoredFingerprint($locale) === $this->computeFingerprint($locale);
    }

    /**
     * @return list<string> paths relative to cv/, sorted for a stable hash
     */
    private function listSourceFiles(string $locale): array
    {
        $files = ['cv.' . $locale . '.yaml'];

        foreach (glob($this->cvDirectory . '/*', GLOB_ONLYDIR) ?: [] as $directory) {
            if (basename($directory) === self::BUILD_DIRECTORY) {
                continue;
            }

            $iterator = new \RecursiveIteratorIterator(
                new \RecursiveDirectoryIterator($directory, \FilesystemIterator::SKIP_DOTS),
            );

            foreach ($iterator as $file) {
                if ($file->isFile()) {
                    $files[] = substr($file->getPathname(), strlen($this->cvDirectory) + 1);
                }
            }
        }

        sort($files);

        return $files;
    }
}
