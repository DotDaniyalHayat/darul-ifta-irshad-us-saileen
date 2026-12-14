import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SiteShell, { useLanguage } from "@/components/SiteShell";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { language } = useLanguage();
  const urdu = language === "ur";

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <SiteShell>
      <main
        className="grid min-h-[55vh] w-full place-items-center bg-[#F4F8FC] px-4 py-12 dark:bg-[#081B33]"
        lang={language}
        dir={urdu ? "rtl" : "ltr"}
      >
        <Card className="liquid-glass mx-4 w-full max-w-lg rounded-3xl border border-[#2878D0]/24 dark:border-white/15">
          <CardContent className="pb-8 pt-8 text-center">
            <div className="mb-6 flex justify-center">
              <AlertCircle className="h-14 w-14 text-[#2878D0] dark:text-[#93C5FD]" />
            </div>

            <h1 className="ltr-isolate mb-2 font-display text-4xl font-bold text-[#172B45] dark:text-white">404</h1>

            <h2 className={urdu ? "mb-4 urdu-h2 text-center font-semibold text-[#172B45] dark:text-[#DCEBFA]" : "mb-4 text-xl font-semibold text-[#172B45] dark:text-[#DCEBFA]"}>
              {urdu ? "صفحہ موجود نہیں" : "Page Not Found"}
            </h2>

            <p className={urdu ? "mb-8 urdu-body text-center text-[#4A6282] dark:text-[#DCEBFA]/85" : "mb-8 leading-relaxed text-[#4A6282] dark:text-[#DCEBFA]/85"}>
              {urdu
                ? "آپ جس صفحے کو تلاش کر رہے ہیں وہ موجود نہیں ہے۔"
                : "Sorry, the page you are looking for doesn't exist."}
              <br />
              {urdu
                ? "ممکن ہے اسے منتقل یا حذف کر دیا گیا ہو۔"
                : "It may have been moved or deleted."}
            </p>

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                onClick={handleGoHome}
                className={`apple-press-btn rounded-xl bg-[#123B66] px-6 py-2.5 text-white shadow-md transition-all duration-200 hover:bg-[#2878D0] hover:shadow-lg dark:bg-[#2878D0] dark:text-white dark:hover:bg-[#1E66B8] ${
                  urdu ? "urdu-btn" : ""
                }`}
              >
                <Home className="w-4 h-4 shrink-0" />
                {urdu ? "سرورق پر جائیں" : "Go Home"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </SiteShell>
  );
}
