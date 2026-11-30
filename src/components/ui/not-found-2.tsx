import type React from "react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useLang } from "@/i18n";
import { HomeIcon, CompassIcon } from "lucide-react";

export interface NotFoundProps {
  onGoHome?: () => void;
  onExplore?: () => void;
  homeHref?: string;
  exploreHref?: string;
}

export function NotFound({
  onGoHome,
  onExplore,
  homeHref = "/",
  exploreHref = "/#projects",
}: NotFoundProps = {}) {
  const { lang } = useLang();
  const isAr = lang === "ar";

  const handleGoHome = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onGoHome || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onGoHome();
  };

  const handleExplore = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onExplore || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onExplore();
  };

  return (
    <div
      data-section-theme="dark"
      className="dark relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background text-foreground"
    >
      <Empty>
        <EmptyHeader>
          <EmptyTitle
            dir="ltr"
            className="mask-b-from-20% mask-b-to-80% font-extrabold text-9xl"
          >
            404
          </EmptyTitle>
          <EmptyDescription className="-mt-8 sm:text-nowrap text-foreground/80">
            {isAr ? (
              <>
                الصفحة التي تبحث عنها ربما تم نقلها <br />
                أو لم تعد موجودة.
              </>
            ) : (
              <>
                The page you&apos;re looking for might have been <br />
                moved or doesn&apos;t exist.
              </>
            )}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild>
              <a href={homeHref} onClick={handleGoHome}>
                <HomeIcon
                  className="size-4 me-2"
                  data-icon="inline-start"
                />
                {isAr ? "الرئيسية" : "Go Home"}
              </a>
            </Button>

            <Button asChild variant="outline">
              <a href={exploreHref} onClick={handleExplore}>
                <CompassIcon
                  className="size-4 me-2"
                  data-icon="inline-start"
                />
                {isAr ? "استكشف" : "Explore"}
              </a>
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </div>
  );
}
