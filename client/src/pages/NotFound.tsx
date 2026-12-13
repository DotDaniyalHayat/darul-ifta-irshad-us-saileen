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
        className="grid min-h-[55vh] w-full place-items-center bg-[#FBF9F3] px-4 py-12 dark:bg-[#041226]"
        lang={language}
        dir={urdu ? "rtl" : "ltr"}
      >
        <Card className="mx-4 w-full max-w-lg rounded-none border border-[#D8D0C3] bg-white shadow-[0_14px_34px_rgba(16,34,58,.08)] dark:border-white/15 dark:bg-[#071F3D]">
          <CardContent className="pb-8 pt-8 text-center">
            <div className="mb-6 flex justify-center">
              <AlertCircle className="h-14 w-14 text-[#C89C46]" />
            </div>

            <h1 className="mb-2 font-display text-4xl font-bold text-[#10223A] dark:text-white">404</h1>

            <h2 className={urdu ? "mb-4 font-urdu text-2xl font-semibold text-[#10223A] dark:text-[#E5EEF9]" : "mb-4 text-xl font-semibold text-[#10223A] dark:text-[#E5EEF9]"}>
              {urdu ? "صفحہ موجود نہیں" : "Page Not Found"}
            </h2>

            <p className={urdu ? "mb-8 font-urdu text-lg leading-loose text-[#52627A] dark:text-[#B8CAE2]" : "mb-8 leading-relaxed text-[#52627A] dark:text-[#B8CAE2]"}>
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
                className="rounded-none bg-[#075A9B] px-6 py-2.5 text-white shadow-md transition-all duration-200 hover:bg-[#064A80] hover:shadow-lg dark:bg-[#0B6BB8] dark:hover:bg-[#075A9B]"
              >
                <Home className="w-4 h-4" />
                {urdu ? "سرورق پر جائیں" : "Go Home"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </SiteShell>
  );
}
