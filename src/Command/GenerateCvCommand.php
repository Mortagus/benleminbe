<?php

namespace App\Command;

use App\Public\Service\CvProvider;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Symfony\Component\Process\Process;

/**
 * Renders cv/cv.<locale>.yaml into cv/build/cv.<locale>.pdf with RenderCV.
 *
 * RenderCV needs Python 3.12+, which production does not have: PDFs are
 * generated locally and committed. A PDF is only rendered again when its
 * sources changed, and --check (no RenderCV needed) fails on a stale PDF.
 */
#[AsCommand(
    name: 'app:cv:generate',
    description: 'Génère les CV PDF de cv/build/ avec RenderCV quand leurs sources ont changé',
)]
final class GenerateCvCommand extends Command
{
    private const int RENDER_TIMEOUT_SECONDS = 120;

    public function __construct(
        private readonly CvProvider $cvProvider,
        private readonly Filesystem $filesystem = new Filesystem(),
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('locales', InputArgument::IS_ARRAY, 'Langues à générer (par défaut : toutes celles qui ont un cv.<locale>.yaml)')
            ->addOption('force', null, InputOption::VALUE_NONE, 'Régénère même si les sources n\'ont pas changé (par exemple après une mise à jour de RenderCV)')
            ->addOption('check', null, InputOption::VALUE_NONE, 'Vérifie seulement que les PDF versionnés correspondent à leurs sources, sans RenderCV')
            ->addOption('rendercv', null, InputOption::VALUE_REQUIRED, 'Exécutable RenderCV', 'rendercv');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $sourceLocales = $this->cvProvider->getSourceLocales();
        $requestedLocales = $input->getArgument('locales') ?: $sourceLocales;

        $missingLocales = array_diff($requestedLocales, $sourceLocales);

        if ($missingLocales !== []) {
            $io->error(sprintf('Aucune source pour : %s (attendu : cv/cv.<locale>.yaml).', implode(', ', $missingLocales)));

            return Command::FAILURE;
        }

        if ($requestedLocales === []) {
            $io->error('Aucune source de CV trouvée dans cv/.');

            return Command::FAILURE;
        }

        if ($input->getOption('check')) {
            return $this->check($io, $requestedLocales);
        }

        $generatedCount = 0;

        foreach ($requestedLocales as $locale) {
            if (!$input->getOption('force') && $this->cvProvider->isUpToDate($locale)) {
                $io->writeln(sprintf('CV %s : à jour, rien à générer.', $locale));

                continue;
            }

            try {
                $this->render($locale, (string) $input->getOption('rendercv'));
            } catch (ProcessFailedException $exception) {
                $io->error(sprintf("RenderCV a échoué pour le CV %s :\n%s", $locale, $exception->getProcess()->getErrorOutput() ?: $exception->getProcess()->getOutput()));

                return Command::FAILURE;
            } catch (\RuntimeException $exception) {
                $io->error($exception->getMessage());

                return Command::FAILURE;
            }

            $io->writeln(sprintf('CV %s : généré dans %s.', $locale, $this->relativePath($this->cvProvider->getPdfPath($locale))));
            ++$generatedCount;
        }

        $io->success($generatedCount > 0 ? 'CV générés. Pense à commiter cv/build/.' : 'CV déjà à jour.');

        return Command::SUCCESS;
    }

    /**
     * @param list<string> $locales
     */
    private function check(SymfonyStyle $io, array $locales): int
    {
        $staleLocales = array_values(array_filter(
            $locales,
            fn (string $locale): bool => !$this->cvProvider->isUpToDate($locale),
        ));

        if ($staleLocales !== []) {
            $io->error(sprintf(
                'CV pas à jour par rapport à leurs sources : %s. Lancer "make cv" puis commiter cv/build/.',
                implode(', ', $staleLocales),
            ));

            return Command::FAILURE;
        }

        $io->writeln(sprintf('CV à jour : %s.', implode(', ', $locales)));

        return Command::SUCCESS;
    }

    private function render(string $locale, string $renderCvExecutable): void
    {
        // RenderCV writes intermediate files (Typst, rendercv_output/): keep
        // them out of the repository and only copy the PDF back.
        $workDirectory = $this->filesystem->tempnam(sys_get_temp_dir(), 'cv-');
        $this->filesystem->remove($workDirectory);
        $this->filesystem->mkdir($workDirectory);

        try {
            // The fingerprint is taken before rendering so a source edited
            // during the render is detected as stale on the next run.
            $fingerprint = $this->cvProvider->computeFingerprint($locale);

            $process = new Process([
                $renderCvExecutable, 'render', $this->cvProvider->getSourcePath($locale),
                '--output-folder', $workDirectory,
                '--pdf-path', $workDirectory . '/cv.pdf',
                '--typst-path', $workDirectory . '/cv.typ',
                '--dont-generate-markdown',
                '--dont-generate-html',
                '--dont-generate-png',
                '--quiet',
            ]);
            $process->setTimeout(self::RENDER_TIMEOUT_SECONDS);

            try {
                $process->mustRun();
            } catch (ProcessFailedException $exception) {
                if ($process->getExitCode() === 127) {
                    throw new \RuntimeException(sprintf(
                        'RenderCV introuvable ("%s"). L\'installer avec : uv tool install "rendercv[full]"',
                        $renderCvExecutable,
                    ), 0, $exception);
                }

                throw $exception;
            }

            if (!is_file($workDirectory . '/cv.pdf')) {
                throw new \RuntimeException(sprintf('RenderCV n\'a pas produit de PDF pour le CV %s.', $locale));
            }

            $this->filesystem->copy($workDirectory . '/cv.pdf', $this->cvProvider->getPdfPath($locale), true);
            $this->filesystem->dumpFile($this->cvProvider->getFingerprintPath($locale), $fingerprint . "\n");
        } finally {
            $this->filesystem->remove($workDirectory);
        }
    }

    private function relativePath(string $path): string
    {
        return rtrim($this->filesystem->makePathRelative(dirname($path), dirname($this->cvProvider->getCvDirectory())), '/') . '/' . basename($path);
    }
}
