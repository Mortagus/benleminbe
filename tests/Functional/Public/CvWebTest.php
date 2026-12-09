<?php

declare(strict_types=1);

namespace App\Tests\Functional\Public;

use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/**
 * Runs against the committed PDFs of cv/build/.
 */
final class CvWebTest extends WebTestCase
{
    public function testTheEnglishCvIsServedInline(): void
    {
        $client = static::createClient();
        $client->request('GET', '/en/cv');

        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/pdf');
        self::assertStringContainsString('inline', (string) $client->getResponse()->headers->get('Content-Disposition'));
        self::assertStringContainsString('Benjamin_Lemin_CV_en.pdf', (string) $client->getResponse()->headers->get('Content-Disposition'));
        self::assertNotNull($client->getResponse()->getEtag());
    }

    /**
     * The English fallback for a locale without PDF is covered by CvProviderTest.
     */
    public function testTheFrenchCvIsServedOnTheFrenchRoute(): void
    {
        $client = static::createClient();
        $client->request('GET', '/fr/cv');

        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/pdf');
        self::assertStringContainsString('Benjamin_Lemin_CV_fr.pdf', (string) $client->getResponse()->headers->get('Content-Disposition'));
    }

    public function testAnUnchangedCvIsNotSentAgain(): void
    {
        $client = static::createClient();
        $client->request('GET', '/en/cv');
        $etag = (string) $client->getResponse()->getEtag();

        $client->request('GET', '/en/cv', server: ['HTTP_IF_NONE_MATCH' => $etag]);

        self::assertResponseStatusCodeSame(304);
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function provideLegacyPdfUrls(): iterable
    {
        yield 'dated fr' => ['/files/cv/Benjamin_Lemin_Senior_Backend_Developer_CV_2026_fr.pdf', '/fr/cv'];
        yield 'dated en' => ['/files/cv/Benjamin_Lemin_Senior_Backend_Developer_CV_2026_en.pdf', '/en/cv'];
        yield 'old fr' => ['/files/cv/benjamin_lemin_backend_developer_fr.pdf', '/fr/cv'];
        yield 'old en' => ['/files/cv/benjamin_lemin_backend_developer_en.pdf', '/en/cv'];
    }

    #[DataProvider('provideLegacyPdfUrls')]
    public function testLegacyPdfUrlsRedirectPermanentlyToTheCvRoute(string $legacyUrl, string $expectedTarget): void
    {
        $client = static::createClient();
        $client->request('GET', $legacyUrl);

        self::assertResponseStatusCodeSame(301);
        self::assertResponseRedirects($expectedTarget);
    }

    public function testTheHomePageLinksToTheCvRoute(): void
    {
        $client = static::createClient();
        $crawler = $client->request('GET', '/fr');

        self::assertResponseIsSuccessful();

        $cvLinks = $crawler->filter('a[data-track="cv"]');
        self::assertCount(2, $cvLinks);
        self::assertMatchesRegularExpression('#^/fr/cv\?v=[0-9a-f]{12}$#', (string) $cvLinks->first()->attr('href'));
    }
}
