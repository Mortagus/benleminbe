<?php

namespace App\Public\Controller;

use App\Public\Service\CvProvider;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\Routing\Attribute\Route;

final class CvController extends AbstractController
{
    private const int CACHE_MAX_AGE_SECONDS = 3600;

    public function __construct(
        private readonly CvProvider $cvProvider,
    ) {}

    #[Route(
        path: '/{_locale}/cv',
        name: 'app_cv',
        requirements: ['_locale' => 'fr|en'],
        methods: ['GET'],
    )]
    public function show(Request $request, string $_locale): Response
    {
        $cv = $this->cvProvider->getCv($_locale);

        if ($cv === null) {
            throw $this->createNotFoundException('No generated CV PDF.');
        }

        $response = new BinaryFileResponse($cv['path']);
        $response->headers->set('Content-Type', 'application/pdf');
        $response->setContentDisposition(
            ResponseHeaderBag::DISPOSITION_INLINE,
            'Benjamin_Lemin_CV_' . $cv['locale'] . '.pdf',
        );
        $response->setEtag($cv['version']);
        $response->setPublic();
        $response->setMaxAge(self::CACHE_MAX_AGE_SECONDS);
        $response->isNotModified($request);

        return $response;
    }

    /**
     * The PDFs used to live in public/files/cv/: keep their URLs working.
     */
    #[Route(
        path: '/files/cv/{filename}',
        name: 'app_cv_legacy_redirect',
        requirements: ['filename' => '[^/]+\.pdf'],
        methods: ['GET'],
    )]
    public function redirectLegacyFile(string $filename): RedirectResponse
    {
        $locale = preg_match('/_fr\.pdf$/i', $filename) === 1 ? 'fr' : 'en';

        return $this->redirectToRoute('app_cv', ['_locale' => $locale], Response::HTTP_MOVED_PERMANENTLY);
    }
}
