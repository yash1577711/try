import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { useLanguage } from "@/contexts/LanguageContext";
import { colors } from "@/lib/colors";

export default function NotFound() {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center px-4">
      {/* <Header /> */}
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4" style={{ color: colors.pink }}>404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">{t('notFound.title')}</h2>
        <p className="text-gray-600 mb-8">
          {t('notFound.message')}
        </p>
        <Link href="/">
          <Button 
            className="font-semibold text-white shadow-lg hover:shadow-xl transition-all"
            style={{ backgroundColor: colors.pink }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#E452E1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = colors.pink;
            }}
          >
            {t('notFound.goBackHome')}
          </Button>
        </Link>
      </div>
    </div>
  );
}