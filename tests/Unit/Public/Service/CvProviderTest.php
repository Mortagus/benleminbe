<?php

declare(strict_types=1);

namespace App\Tests\Unit\Public\Service;

use App\Public\Service\CvProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Filesystem\Filesystem;

final class CvProviderTest extends TestCase
{
    private Filesystem $filesystem;

    private string $cvDirectory;

    protected function setUp(): void
    {
        $this->filesystem = new Filesystem();
        $this->cvDirectory = sys_get_temp_dir() . '/cv-provider-test-' . bin2hex(random_bytes(4));

        $this->filesystem->dumpFile($this->cvDirectory . '/cv.en.yaml', "cv:\n  name: Test\n");
        $this->filesystem->dumpFile($this->cvDirectory . '/theme/Header.j2.typ', 'header');
        $this->filesystem->dumpFile($this->cvDirectory . '/theme/entries/Entry.j2.typ', 'entry');
        $this->filesystem->mkdir($this->cvDirectory . '/build');
    }

    protected function tearDown(): void
    {
        $this->filesystem->remove($this->cvDirectory);
    }

    public function testItListsTheLocalesThatHaveASource(): void
    {
        $this->filesystem->dumpFile($this->cvDirectory . '/cv.fr.yaml', 'cv: {}');
        $this->filesystem->dumpFile($this->cvDirectory . '/notes.yaml', 'ignored');

        self::assertSame(['en', 'fr'], $this->createProvider()->getSourceLocales());
    }

    public function testTheFingerprintChangesWhenTheContentChanges(): void
    {
        $provider = $this->createProvider();
        $before = $provider->computeFingerprint('en');

        $this->filesystem->dumpFile($this->cvDirectory . '/cv.en.yaml', "cv:\n  name: Other\n");

        self::assertNotSame($before, $provider->computeFingerprint('en'));
    }

    public function testTheFingerprintChangesWhenTheThemeChanges(): void
    {
        $provider = $this->createProvider();
        $before = $provider->computeFingerprint('en');

        $this->filesystem->dumpFile($this->cvDirectory . '/theme/entries/Entry.j2.typ', 'entry v2');
        $afterEdit = $provider->computeFingerprint('en');

        $this->filesystem->dumpFile($this->cvDirectory . '/theme/entries/New.j2.typ', 'new');

        self::assertNotSame($before, $afterEdit);
        self::assertNotSame($afterEdit, $provider->computeFingerprint('en'));
    }

    public function testTheFingerprintIgnoresGeneratedFilesAndOtherLocales(): void
    {
        $provider = $this->createProvider();
        $before = $provider->computeFingerprint('en');

        $this->filesystem->dumpFile($this->cvDirectory . '/build/cv.en.pdf', 'pdf');
        $this->filesystem->dumpFile($this->cvDirectory . '/cv.fr.yaml', 'cv: {}');
        $this->filesystem->dumpFile($this->cvDirectory . '/README.md', 'readme');

        self::assertSame($before, $provider->computeFingerprint('en'));
    }

    public function testAPdfIsUpToDateOnlyWhenItsStoredFingerprintMatchesItsSources(): void
    {
        $provider = $this->createProvider();
        self::assertFalse($provider->isUpToDate('en'), 'No PDF yet');

        $this->storeBuild('en', $provider->computeFingerprint('en'));
        self::assertTrue($provider->isUpToDate('en'));

        $this->filesystem->dumpFile($this->cvDirectory . '/theme/Header.j2.typ', 'header v2');
        self::assertFalse($provider->isUpToDate('en'), 'Theme changed since the PDF was generated');
    }

    public function testItServesTheRequestedLocaleAndFallsBackToEnglish(): void
    {
        $provider = $this->createProvider();
        $fingerprint = $provider->computeFingerprint('en');
        $this->storeBuild('en', $fingerprint);

        $englishCv = $provider->getCv('en');
        self::assertNotNull($englishCv);
        self::assertSame('en', $englishCv['locale']);
        self::assertSame(substr($fingerprint, 0, 12), $englishCv['version']);

        $frenchCv = $provider->getCv('fr');
        self::assertNotNull($frenchCv);
        self::assertSame('en', $frenchCv['locale'], 'No French PDF yet: falls back to English');

        $this->storeBuild('fr', 'french-fingerprint');
        self::assertSame('fr', $provider->getCv('fr')['locale'] ?? null);
    }

    public function testItReturnsNullWhenNoPdfWasGenerated(): void
    {
        self::assertNull($this->createProvider()->getCv('fr'));
    }

    private function createProvider(): CvProvider
    {
        return new CvProvider($this->cvDirectory);
    }

    private function storeBuild(string $locale, string $fingerprint): void
    {
        $this->filesystem->dumpFile($this->cvDirectory . '/build/cv.' . $locale . '.pdf', '%PDF-1.7');
        $this->filesystem->dumpFile($this->cvDirectory . '/build/cv.' . $locale . '.fingerprint', $fingerprint . "\n");
    }
}
