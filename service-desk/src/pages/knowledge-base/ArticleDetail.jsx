import React, { useEffect, useState } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { getArticleById } from "../../services/knowledgeBaseService.js";
import Navbar from "../../components/layout/Navbar.jsx";
import { getNavbarVariant, DEFAULT_LAYOUT } from "../../data/navbarVariants.jsx";
import { useLogout } from "../../hooks/useLogout.js";
import { ArrowLeft, Download } from "lucide-react";

const HTML_TAG_REGEX = /<\/?[a-z][\s\S]*>/i;

const formatArticleContent = (content = "") => {
  if (!content) return "";
  return HTML_TAG_REGEX.test(content) ? content : content.replace(/\n/g, "<br />");
};

const adaptArticleData = (apiArticle) => {
  if (!apiArticle) return null;
  return {
    id: apiArticle.id_kb,
    title: apiArticle.name_article_kb,
    category: apiArticle.category_kb,
    content: apiArticle.article_content,
    createdAt: apiArticle.created_at,
    author: apiArticle.user ? apiArticle.user.name : 'N/A',
    attachment: apiArticle.attachment_kb,
  };
};

export default function ArticleDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const handleLogout = useLogout();

  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const savedMode = localStorage.getItem("isDarkMode");
    if (savedMode !== null) {
      return JSON.parse(savedMode);
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  React.useEffect(() => {
    localStorage.setItem("isDarkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = React.useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const requestedLayout = searchParams.get("layout") || DEFAULT_LAYOUT;

  const { key: layoutKey, links, actions } = React.useMemo(
    () =>
      getNavbarVariant(requestedLayout, {
        onLogout: handleLogout,
        toggleDarkMode,
        isDarkMode,
      }),
    [requestedLayout, handleLogout, toggleDarkMode, isDarkMode]
  );
  
  const articlePath = React.useMemo(
    () => `/artikel?layout=${layoutKey}`,
    [layoutKey]
  );

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const response = await getArticleById(id);
        setArticle(adaptArticleData(response.data));
      } catch (err) {
        setError(err.message || "Gagal memuat artikel.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  const containerClass = isDarkMode
    ? "bg-gray-900 border-indigo-500/70 text-gray-100"
    : "bg-white border-indigo-500 text-gray-900";
  const headerClass = isDarkMode ? "bg-indigo-600" : "bg-indigo-500";
  const categoryTextClass = isDarkMode ? "text-indigo-200" : "text-indigo-100";
  const contentClass = isDarkMode ? "text-gray-300" : "text-gray-700";
  const formattedArticleContent = React.useMemo(
    () => formatArticleContent(article?.content),
    [article?.content]
  );

  const renderCardContent = () => {
    if (loading) {
      return (
        <div className={`${containerClass} rounded-xl border-2 shadow-lg overflow-hidden transition-colors duration-300`}>
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-500"></div>
            <p className={`mt-4 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Memuat artikel...</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className={`${containerClass} rounded-xl border-2 shadow-lg overflow-hidden transition-colors duration-300`}>
          <div className="flex items-center justify-center py-20">
            <p className="text-red-500">{error}</p>
          </div>
        </div>
      );
    }

    if (!article) {
      return (
        <div className={`${containerClass} rounded-xl border-2 shadow-lg overflow-hidden transition-colors duration-300`}>
          <div className="flex items-center justify-center py-20">
            <p className={isDarkMode ? "text-gray-400" : "text-gray-500"}>Artikel tidak ditemukan.</p>
          </div>
        </div>
      );
    }

    return (
      <div className={`${containerClass} rounded-xl border-2 shadow-lg overflow-hidden transition-colors duration-300`}>
        <div className={`${headerClass} px-6 py-4`}>
          <p className={`text-sm ${categoryTextClass} mb-1`}>{article.category}</p>
          <h1 className="text-3xl font-bold text-white">{article.title}</h1>
          <div className="flex items-center justify-between mt-2 text-sm text-indigo-200">
            <span>Oleh: {article.author}</span>
            <span>{new Date(article.createdAt).toLocaleDateString("id-ID", { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
        <div className="p-6">
          <div
            className={`rich-text-editor max-w-none ${contentClass}`}
            dangerouslySetInnerHTML={{ __html: formattedArticleContent }}
          />

          {article.attachment && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2">Lampiran</h3>
              {/\.(jpg|jpeg|png|gif)$/i.test(article.attachment) ? (
                <img src={article.attachment} alt="Lampiran" className="max-w-full h-auto rounded-lg border" />
              ) : (
                <a
                  href={article.attachment}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-200 dark:hover:bg-indigo-800"
                >
                  <Download size={16} />
                  <span>Unduh Lampiran</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`relative font-sans min-h-screen transition-colors duration-500 ${ 
        isDarkMode ? "bg-gray-950 text-gray-100" : "bg-gray-50 text-gray-900"
      }`}
    >
      <div
        className={`absolute inset-0 ${
          isDarkMode ? "opacity-20" : "opacity-100"
        }`}
        style={{
          backgroundImage: "url('/images/backgrounds/page-bg.png')",
          backgroundSize: "cover",
          backgroundAttachment: "scroll",
        }}
      >
        <div
          className="absolute bottom-0 left-0 w-full h-1/3"
          style={{
            background: isDarkMode
              ? "linear-gradient(to top, rgba(30, 27, 75, 0.9), transparent)"
              : "linear-gradient(to top, rgba(79, 70, 229, 1), transparent)",
          }}
        ></div>
      </div>
      <div className="relative z-10">
        <Navbar
          links={links}
          activeLink={articlePath}
          actions={actions}
          isDarkMode={isDarkMode}
        />
        <main className="container mx-auto px-4 pt-6 pb-12">
          <div className="max-w-6xl mx-auto">
            <Link
              to={articlePath}
              className="inline-flex items-center gap-2 text-indigo-500 hover:text-indigo-700 dark:text-indigo-300 dark:hover:text-indigo-400 mb-4"
            >
              <ArrowLeft size={20} />
              <span>Kembali ke daftar artikel</span>
            </Link>
            {renderCardContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
